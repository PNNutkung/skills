# Verify: question-page (ADR 0031)

## Move
<!-- verify: written by verify.mjs; sha256:db47cdf8787ae64a -->
env: cloud (local shell)
run: test ! -e lib/review-page && git diff -M --name-status origin/main...HEAD -- lib/review-page skills/review-page
result: pass
expect: exit 0; regex /^R\d+\s+lib\/review-page\/page\.mjs\s+skills\/review-page\/page\.mjs$/m
```
A	skills/review-page/SKILL.md
R090	lib/review-page/build-css.mjs	skills/review-page/build-css.mjs
A	skills/review-page/build-css.test.mjs
R100	lib/review-page/language.test.mjs	skills/review-page/language.test.mjs
R100	lib/review-page/page.css	skills/review-page/page.css
R100	lib/review-page/page.mjs	skills/review-page/page.mjs
R100	lib/review-page/page.script.test.mjs	skills/review-page/page.script.test.mjs
R099	lib/review-page/page.test.mjs	skills/review-page/page.test.mjs
R100	lib/review-page/page.tw.css	skills/review-page/page.tw.css
```

## Skill
<!-- verify: written by verify.mjs; sha256:20480d7c40336f7a -->
env: cloud (local shell)
run: node rules/checks/skill-size.mjs >/dev/null && grep -m1 '^name: review-page$' skills/review-page/SKILL.md
result: pass
expect: exit 0; text "name: review-page"
```
name: review-page
skills/definition-of-done/SKILL.md has 298 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/dev-workflow/SKILL.md has 920 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/paired-agent-tdd/SKILL.md has 1071 bytes of room under its 14000 cap: move the next long text into plan-json.md or probes.md
skills/verify/SKILL.md has 2 bytes of room under its 16000 cap: move the next long text into a reference file linked from SKILL.md
skills/zero-trust-review/SKILL.md has 1077 bytes of room under its 16000 cap: move the next long text into report.md or checklist.md
```

## Imports
<!-- verify: written by verify.mjs; sha256:aaf65e864e366147 -->
env: cloud (local shell)
run: node --test skills/dev-workflow/board.e2e.test.mjs skills/qa-sweep/findings.test.mjs skills/definition-of-done/review-html.e2e.test.mjs skills/retro/review-html.e2e.test.mjs skills/verify/verify.test.mjs skills/zero-trust-review/report-page.test.mjs skills/branch-summary/build-report.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Imports
```
TAP version 13
# Subtest: should round-trip the markdown exactly when it holds script tags, comments and replacement patterns
ok 1 - should round-trip the markdown exactly when it holds script tags, comments and replacement patterns
  ---
  duration_ms: 2.019787
  type: 'test'
  ...
# Subtest: should add no script or comment markup when the markdown is hostile
ok 2 - should add no script or comment markup when the markdown is hostile
  ---
  duration_ms: 0.356095
  type: 'test'
  ...
# Subtest: should escape the title when the first heading holds markup
ok 3 - should escape the title when the first heading holds markup
  ---
  duration_ms: 0.174294
  type: 'test'
  ...
# Subtest: should replace each placeholder once when the markdown contains the placeholders
ok 4 - should replace each placeholder once when the markdown contains the placeholders
  ---
  duration_ms: 0.613052
  type: 'test'
  ...
# Subtest: should use a default title when the markdown has no top-level heading
ok 5 - should use a default title when the markdown has no top-level heading
  ---
  duration_ms: 0.122716
  type: 'test'
  ...
# Subtest: should exit 64 with a usage line when an argument is missing
ok 6 - should exit 64 with a usage line when an argument is missing
  ---
  duration_ms: 74.30692
  type: 'test'
  ...
# Subtest: should write the report file when run with two paths
ok 7 - should write the report file when run with two paths
  ---
  duration_ms: 64.215635
  type: 'test'
  ...
# Subtest: should write the report file when run through a symlinked skill directory
ok 8 - should write the report file when run through a symlinked skill directory
  ---
  duration_ms: 70.801863
  type: 'test'
  ...
# Subtest: should allow exactly the inline script by hash when the report is built
ok 9 - should allow exactly the inline script by hash when the report is built
  ---
  duration_ms: 0.540611
  type: 'test'
  ...
# Subtest: should not allow unsafe script sources when the policy is read
ok 10 - should not allow unsafe script sources when the policy is read
  ---
  duration_ms: 0.793668
  type: 'test'
  ...
# Subtest: should pin every CDN script to an exact version with an integrity hash
ok 11 - should pin every CDN script to an exact version with an integrity hash
  ---
  duration_ms: 8.754727
  type: 'test'
  ...
# Subtest: should refuse a template without exactly one inline script
ok 12 - should refuse a template without exactly one inline script
  ---
  duration_ms: 0.631815
  type: 'test'
  ...
# Subtest: should accept a full report when it has the title, Summary and Test Coverage (Gate)
ok 13 - should accept a full report when it has the title, Summary and Test Coverage (Gate)
  ---
  duration_ms: 3.25707
  type: 'test'
  ...
# Subtest: should accept the fast-path format when it has a title and a Branch line but no Summary (Gate)
ok 14 - should accept the fast-path format when it has a title and a Branch line but no Summary (Gate)
  ---
  duration_ms: 0.23032
  type: 'test'
  ...
# Subtest: should name the missing Summary when a full report drops it (Gate)
ok 15 - should name the missing Summary when a full report drops it (Gate)
  ---
  duration_ms: 0.127704
  type: 'test'
  ...
# Subtest: should name the missing Test Coverage when a full report drops it (Gate)
ok 16 - should name the missing Test Coverage when a full report drops it (Gate)
  ---
  duration_ms: 0.085798
  type: 'test'
  ...
# Subtest: should name the missing title when the first heading is not a level-one heading (Gate)
ok 17 - should name the missing title when the first heading is not a level-one heading (Gate)
  ---
  duration_ms: 0.223387
  type: 'test'
  ...
# Subtest: should not take a fast path when the Branch line has no title above it (Gate)
ok 18 - should not take a fast path when the Branch line has no title above it (Gate)
  ---
  duration_ms: 0.079598
  type: 'test'
  ...
# Subtest: should not take a fast path when a report with a Branch line also has a level-two section (
... [cut: the output was 46358 chars; the first and last 4000 are kept] ...
    duration_ms: 414.938153
      type: 'test'
      ...
    # Subtest: should write accepted A<n> and met when the accepted entry has missed false
    ok 4 - should write accepted A<n> and met when the accepted entry has missed false
      ---
      duration_ms: 314.904907
      type: 'test'
      ...
    # Subtest: should read not met when the accepted entry has missed false and the other item fails
    ok 5 - should read not met when the accepted entry has missed false and the other item fails
      ---
      duration_ms: 315.044635
      type: 'test'
      ...
    # Subtest: should print missed on each accepted entry when plan shows the checked plan
    ok 6 - should print missed on each accepted entry when plan shows the checked plan
      ---
      duration_ms: 183.431415
      type: 'test'
      ...
    1..6
ok 115 - accepted entry with a missed target (ADR 0029)
  ---
  duration_ms: 1717.486516
  type: 'suite'
  ...
# Subtest: optionalModule
    # Subtest: should give the review-page module when it is installed and null when the module is not there
    ok 1 - should give the review-page module when it is installed and null when the module is not there
      ---
      duration_ms: 0.897721
      type: 'test'
      ...
    1..1
ok 116 - optionalModule
  ---
  duration_ms: 1.120665
  type: 'suite'
  ...
# Subtest: zero-trust-review report page
    # Subtest: should write the page next to the report and print its path when the report exists
    ok 1 - should write the page next to the report and print its path when the report exists
      ---
      duration_ms: 36.611165
      type: 'test'
      ...
    # Subtest: should print a warning and exit 0 when the report cannot be read
    ok 2 - should print a warning and exit 0 when the report cannot be read
      ---
      duration_ms: 38.643018
      type: 'test'
      ...
    # Subtest: should write no page when ZT_REVIEW_HTML_ENABLED is false
    ok 3 - should write no page when ZT_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 40.12254
      type: 'test'
      ...
    # Subtest: should warn and exit 0 when the skill is installed without the review-page skill
    ok 4 - should warn and exit 0 when the skill is installed without the review-page skill
      ---
      duration_ms: 59.96239
      type: 'test'
      ...
    # Subtest: should print nothing and exit 0 when another script imports it
    ok 5 - should print nothing and exit 0 when another script imports it
      ---
      duration_ms: 38.428715
      type: 'test'
      ...
    # Subtest: should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
    ok 6 - should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named
      ---
      duration_ms: 75.030552
      type: 'test'
      ...
    # Subtest: should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
    ok 7 - should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset
      ---
      duration_ms: 75.937566
      type: 'test'
      ...
    # Subtest: should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 8 - should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 41.994592
      type: 'test'
      ...
    1..8
ok 117 - zero-trust-review report page
  ---
  duration_ms: 407.961204
  type: 'suite'
  ...
# Subtest: optionalModule
    # Subtest: should give the review-page module when it is installed and null when the module is not there
    ok 1 - should give the review-page module when it is installed and null when the module is not there
      ---
      duration_ms: 0.757129
      type: 'test'
      ...
    1..1
ok 118 - optionalModule
  ---
  duration_ms: 0.962089
  type: 'suite'
  ...
1..118
# tests 169
# suites 21
# pass 169
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 25743.263049
```

## NoLib
<!-- verify: written by verify.mjs; sha256:d40382dfc448c2ce -->
env: cloud (local shell)
run: node --test rules/checks/no-lib-review-page.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NoLib
```
TAP version 13
# Subtest: no-lib-review-page
    # Subtest: should pass when no tracked file names the old renderer path
    ok 1 - should pass when no tracked file names the old renderer path
      ---
      duration_ms: 103.679616
      type: 'test'
      ...
    # Subtest: should fail with each file and line when a tracked file names the old renderer path
    ok 2 - should fail with each file and line when a tracked file names the old renderer path
      ---
      duration_ms: 130.577584
      type: 'test'
      ...
    # Subtest: should skip docs/adr, docs/verify, the test merge map and untracked files when they name the old path
    ok 3 - should skip docs/adr, docs/verify, the test merge map and untracked files when they name the old path
      ---
      duration_ms: 113.903228
      type: 'test'
      ...
    # Subtest: should not count a longer folder name when it only starts with the old path
    ok 4 - should not count a longer folder name when it only starts with the old path
      ---
      duration_ms: 135.88141
      type: 'test'
      ...
    # Subtest: should allow only line 2 of page.tw.css when the build input names the old path
    ok 5 - should allow only line 2 of page.tw.css when the build input names the old path
      ---
      duration_ms: 129.523522
      type: 'test'
      ...
    # Subtest: should give exit 2 and the usage when an argument is unknown or --root has no value
    ok 6 - should give exit 2 and the usage when an argument is unknown or --root has no value
      ---
      duration_ms: 0.371635
      type: 'test'
      ...
    # Subtest: should print the JSON line and exit 1 when it runs as a script on a repo with a hit
    ok 7 - should print the JSON line and exit 1 when it runs as a script on a repo with a hit
      ---
      duration_ms: 186.206865
      type: 'test'
      ...
    # Subtest: should skip a tracked file when it is gone from the disk
    ok 8 - should skip a tracked file when it is gone from the disk
      ---
      duration_ms: 102.759819
      type: 'test'
      ...
    # Subtest: should say it started as a script only when the path is this file
    ok 9 - should say it started as a script only when the path is this file
      ---
      duration_ms: 0.3636
      type: 'test'
      ...
    1..9
ok 1 - no-lib-review-page
  ---
  duration_ms: 904.852077
  type: 'suite'
  ...
1..1
# tests 9
# suites 1
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 993.323794
```

## NpxAlone
<!-- verify: written by verify.mjs; sha256:e28e0bc67006370f -->
env: cloud (local shell)
run: node --test skills/definition-of-done/review-html.e2e.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with NpxAlone
```
TAP version 13
# Subtest: dod review pages
    # Subtest: should write questions.html with a picker that preselects the recommended answers when questions pass
    ok 1 - should write questions.html with a picker that preselects the recommended answers when questions pass
      ---
      duration_ms: 197.847123
      type: 'test'
      ...
    # Subtest: should render the thai copy of the questions when questions.th.md is in the run folder
    ok 2 - should render the thai copy of the questions when questions.th.md is in the run folder
      ---
      duration_ms: 259.468657
      type: 'test'
      ...
    # Subtest: should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
    ok 3 - should write the confirm page next to the dod and the adr page in the run folder when check and adr pass
      ---
      duration_ms: 424.961836
      type: 'test'
      ...
    # Subtest: should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
    ok 4 - should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false
      ---
      duration_ms: 240.463971
      type: 'test'
      ...
    # Subtest: should warn and write no page when the skill is installed without the review-page skill
    ok 5 - should warn and write no page when the skill is installed without the review-page skill
      ---
      duration_ms: 176.066432
      type: 'test'
      ...
    # Subtest: should write the questions page when only definition-of-done and review-page are installed
    ok 6 - should write the questions page when only definition-of-done and review-page are installed
      ---
      duration_ms: 187.773329
      type: 'test'
      ...
    # Subtest: should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
    ok 7 - should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false
      ---
      duration_ms: 466.488957
      type: 'test'
      ...
    # Subtest: should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
    ok 8 - should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy
      ---
      duration_ms: 271.714115
      type: 'test'
      ...
    # Subtest: should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
    ok 9 - should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy
      ---
      duration_ms: 204.254315
      type: 'test'
      ...
    # Subtest: should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
    ok 10 - should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code
      ---
      duration_ms: 229.249951
      type: 'test'
      ...
    # Subtest: should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
    ok 11 - should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value
      ---
      duration_ms: 209.549236
      type: 'test'
      ...
    1..11
ok 1 - dod review pages
  ---
  duration_ms: 2869.461505
  type: 'suite'
  ...
# Subtest: optionalModule
    # Subtest: should give the review-page module when it is installed and null when the module is not there
    ok 1 - should give the review-page module when it is installed and null when the module is not there
      ---
      duration_ms: 0.967226
      type: 'test'
      ...
    1..1
ok 2 - optionalModule
  ---
  duration_ms: 1.203397
  type: 'suite'
  ...
1..2
# tests 12
# suites 2
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3012.495106
```

## Same
<!-- verify: written by verify.mjs; sha256:648f4acabd90245a -->
env: cloud (local shell)
run: rm -rf /tmp/claude-0/-home-user/6bfab627-b406-56d3-b04a-65547cf71958/scratchpad/same/out && node /tmp/claude-0/-home-user/6bfab627-b406-56d3-b04a-65547cf71958/scratchpad/same/same.mjs /tmp/claude-0/-home-user/6bfab627-b406-56d3-b04a-65547cf71958/scratchpad/same/before $PWD /tmp/claude-0/-home-user/6bfab627-b406-56d3-b04a-65547cf71958/scratchpad/same/out
result: pass
expect: exit 0; regex /"pages":8,"same":8,"diff":\[\]/
```
{"pages":8,"same":8,"diff":[],"bytes":{"after/en/questions.md":70133,"after/th/questions.md":73476,"after/en/dod.md":49653,"after/th/dod.md":49715,"after/en/adr.md":77476,"after/th/adr.md":77538,"after/en/verify.md":63933,"after/th/verify.md":63995}}
```

## Docs
<!-- verify: written by verify.mjs; sha256:0f1c3f5dc45895fe -->
env: cloud (local shell)
run: node rules/checks/no-lib-review-page.mjs && grep -c 'skill review-page' README.md && grep -l 'ADR 0031' docs/adr/0025-*.md docs/adr/0026-*.md && grep '"version": "2.31.0"' .claude-plugin/plugin.json
result: pass
expect: exit 0; text ""version": "2.31.0""
```
{"ok":true,"hits":[]}
6
docs/adr/0025-review-html.md
docs/adr/0026-page-language.md
  "version": "2.31.0",
```

## Renames
<!-- verify: written by verify.mjs; sha256:84c8bd60f9dfa5b3 -->
env: cloud (local shell)
run: node --test skills/mutation/mutants.renames.test.mjs skills/test-quality/select.test.mjs skills/test-quality/branch.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named or tagged with Renames
```
TAP version 13
# Subtest: should give no lines for a file moved with no change and every line for an added file when the branch moves a folder
ok 1 - should give no lines for a file moved with no change and every line for an added file when the branch moves a folder
  ---
  duration_ms: 275.57655
  type: 'test'
  ...
# Subtest: should give only the edited line of a moved file when the branch moves it and edits one line
ok 2 - should give only the edited line of a moved file when the branch moves it and edits one line
  ---
  duration_ms: 294.361615
  type: 'test'
  ...
# Subtest: should leave out a changed file when it is not in the paths asked for
ok 3 - should leave out a changed file when it is not in the paths asked for
  ---
  duration_ms: 172.352821
  type: 'test'
  ...
# Subtest: reading lcov branch records
    # Subtest: should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
    ok 1 - should give each file its branch records with line, block, branch and times taken when lcov has BRDA lines
      ---
      duration_ms: 6.302873
      type: 'test'
      ...
    # Subtest: should give no records when the text is not lcov or a BRDA line is broken
    ok 2 - should give no records when the text is not lcov or a BRDA line is broken
      ---
      duration_ms: 0.228231
      type: 'test'
      ...
    # Subtest: should skip a BRDA line when its times taken is not a number
    ok 3 - should skip a BRDA line when its times taken is not a number
      ---
      duration_ms: 0.105127
      type: 'test'
      ...
    # Subtest: should join the records and read CRLF ends and backslash paths when a file shows up twice
    ok 4 - should join the records and read CRLF ends and backslash paths when a file shows up twice
      ---
      duration_ms: 0.103549
      type: 'test'
      ...
    1..4
ok 4 - reading lcov branch records
  ---
  duration_ms: 7.421138
  type: 'suite'
  ...
# Subtest: a hostile lcov file
    # Subtest: should read 50,000 branch records of one file in under a second when the lcov is large
    ok 1 - should read 50,000 branch records of one file in under a second when the lcov is large
      ---
      duration_ms: 208.640855
      type: 'test'
      ...
    1..1
ok 5 - a hostile lcov file
  ---
  duration_ms: 208.748811
  type: 'suite'
  ...
# Subtest: uncovered branches on changed lines
    # Subtest: should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
    ok 1 - should list every uncovered branch on a changed line with file, line, block and branch when coverage is under the target
      ---
      duration_ms: 22.472169
      type: 'test'
      ...
    # Subtest: should give 100 and no finding when every branch on the changed lines ran
    ok 2 - should give 100 and no finding when every branch on the changed lines ran
      ---
      duration_ms: 0.303405
      type: 'test'
      ...
    # Subtest: should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
    ok 3 - should give 100 when the changed lines hold no branch and ignore uncovered branches on other lines
      ---
      duration_ms: 0.148214
      type: 'test'
      ...
    # Subtest: should read only the repo file when a test ran a copy of it from another folder
    ok 4 - should read only the repo file when a test ran a copy of it from another folder
      ---
      duration_ms: 0.203004
      type: 'test'
      ...
    1..4
ok 6 - uncovered branches on changed lines
  ---
  duration_ms: 23.465103
  type: 'suite'
  ...
# Subtest: the branch target
    # Subtest: should pass with the percent when the target is lowered to the coverage or below
    ok 1 - should pass with the percent when the target is lowered to the coverage or below
      ---
      duration_ms: 0.348922
      type: 'test'
      ...
    # Subtest: should list the uncovered branches when the coverage is under a lowered target
 
... [cut: the output was 14025 chars; the first and last 4000 are kept] ...
ation_ms: 0.219785
      type: 'test'
      ...
    # Subtest: should give the new-side line before each delete-only hunk when git prints a -U0 diff
    ok 3 - should give the new-side line before each delete-only hunk when git prints a -U0 diff
      ---
      duration_ms: 0.384979
      type: 'test'
      ...
    1..3
ok 12 - diff lines
  ---
  duration_ms: 9.177038
  type: 'suite'
  ...
# Subtest: the lines of an edited test
    # Subtest: should count a test as edited when lines were deleted inside it
    ok 1 - should count a test as edited when lines were deleted inside it
      ---
      duration_ms: 0.269258
      type: 'test'
      ...
    # Subtest: should leave the tests on both sides untouched when the deleted lines sat between them
    ok 2 - should leave the tests on both sides untouched when the deleted lines sat between them
      ---
      duration_ms: 0.276298
      type: 'test'
      ...
    # Subtest: should count a test as edited when the lines deleted sat right after its first line
    ok 3 - should count a test as edited when the lines deleted sat right after its first line
      ---
      duration_ms: 0.118176
      type: 'test'
      ...
    # Subtest: should give the changed lines as they are when nothing was deleted
    ok 4 - should give the changed lines as they are when nothing was deleted
      ---
      duration_ms: 4.954114
      type: 'test'
      ...
    1..4
ok 13 - the lines of an edited test
  ---
  duration_ms: 5.850224
  type: 'suite'
  ...
# Subtest: the change set of a branch
    # Subtest: should list the committed, uncommitted and untracked test and source lines when the branch changes them
    ok 1 - should list the committed, uncommitted and untracked test and source lines when the branch changes them
      ---
      duration_ms: 567.817147
      type: 'test'
      ...
    # Subtest: should list a test file with its deletion points when the branch only deletes lines in it
    ok 2 - should list a test file with its deletion points when the branch only deletes lines in it
      ---
      duration_ms: 399.808686
      type: 'test'
      ...
    # Subtest: should leave out a test and a source when the branch only moves them to another folder
    ok 3 - should leave out a test and a source when the branch only moves them to another folder
      ---
      duration_ms: 466.736508
      type: 'test'
      ...
    # Subtest: should give only the edited lines when the branch moves a test and a source and edits one line in each
    ok 4 - should give only the edited lines when the branch moves a test and a source and edits one line in each
      ---
      duration_ms: 417.527814
      type: 'test'
      ...
    # Subtest: should name a changed test file in another language as not checked when the branch adds it
    ok 5 - should name a changed test file in another language as not checked when the branch adds it
      ---
      duration_ms: 438.049827
      type: 'test'
      ...
    # Subtest: should leave out deleted files, docs and sources in other languages when the branch changes them
    ok 6 - should leave out deleted files, docs and sources in other languages when the branch changes them
      ---
      duration_ms: 385.549841
      type: 'test'
      ...
    # Subtest: should leave out an untracked nested repo when the work tree holds one (a git worktree or clone inside the repo)
    ok 7 - should leave out an untracked nested repo when the work tree holds one (a git worktree or clone inside the repo)
      ---
      duration_ms: 317.467482
      type: 'test'
      ...
    # Subtest: should throw a usage error when the base ref does not exist
    ok 8 - should throw a usage error when the base ref does not exist
      ---
      duration_ms: 140.183856
      type: 'test'
      ...
    1..8
ok 14 - the change set of a branch
  ---
  duration_ms: 3133.593825
  type: 'suite'
  ...
1..14
# tests 47
# suites 11
# pass 47
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3374.82352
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
<!-- verify: written by verify.mjs; sha256:d23cb036e8bf1988 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| scripts that write a page when the skills are installed with npx (skill folders only) | 0 of 7 | 7 of 7 | NpxAlone, Imports | met |

## Correction (2026-12-22)

The `met` in the table above follows from the item results only; NpxAlone runs one script (`dod.mjs`), not seven. A later check copied each page skill with only `review-page` and its documented sibling skills into an empty folder and ran its page tests there. 6 of 7 scripts write a page. `verify` crashes on load, because `lib/outcome` is not in any skill folder. So the target of 7 of 7 is **not met** in this pull request; issue #116 covers the rest.
