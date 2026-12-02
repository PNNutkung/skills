# Verify: branch-summary-why (ADR 0015)

Booked: [cloud] unit + integration + e2e + fuzz; [ci] CI green; [realrun] claude -p before/after on a branch with and without a PR body (A10).

Run 2026-12-01 in the cloud container (Linux, Node 22.23.5) on branch `claude/project-thread-m0kmyo` at 912d0b8, by `skills/verify/verify.mjs` (plan, run, record). Every section below that carries a `verify:` marker was written by verify.mjs from a real run. Items Sources, Unknown, FastPath and Check were run again at 0528292, and RealRun was recorded again from run 4 (2026-12-01 13:24 UTC), with the same verify.mjs plan, reopened.

Notes (hand-written, no result):

- CI on 912d0b8 when this file was written: 4 of 8 check runs pass (node 26 ubuntu, node 22 macOS, node 24 WSL, node 24 asdf), 2 fail, 2 not finished (node 26 macOS queued, node 24 macOS in progress). The 2 failures are outside branch-summary: `node 24 on ubuntu-latest` passes every test (`fail 0`) and then fails `rules/checks/test-time.mjs` (suite 134.7 s, cap 120 s; the same job also fails on main ba2a110); `node 22 on ubuntu-latest` fails one test, `skills/zero-trust-review/testprobe.test.mjs:126` "nondeterministic: differing exit codes across HEAD runs". So `[ci] CI green` is not met yet; item Reuse reads only the WSL job.
- Compat: the DoD item text says "the same as plugin 2.11.0"; main is plugin 2.12.0 and dod.json `backwardCompat` and the Compat tests use 2.12.0. The tests prove 2.12.0.
- Docs: the repo has no CHANGELOG; the README skill table and flags table carry the change.
- RealRun: runs 1 and 2 failed (after-B guessed a cost after `unknown:`, How we know had no source, no "after" run produced the fast path). Commit 6099c0d fixed those and run 3 passed for after-B. Run 3 also showed that a plain commit body never filled Why; commit 0528292 fixed that. Run 4 (after-A and after-B, 2 of each, at 0528292) passes: see the RealRun section and `/mnt/project-files/branch-summary-why/realrun/realrun.md`, Run 4.

## Sections
<!-- verify: written by verify.mjs; sha256:25a8780ea99580b7 -->
env: cloud (local shell)
run: node --test --test-name-pattern="Sections" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Sections
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 154.683899
  type: 'test'
  ...
# Subtest: should point the fast path and the breaking-change rule at report-format.md when Sections 0-2 name a moved part (Split)
ok 2 - should point the fast path and the breaking-change rule at report-format.md when Sections 0-2 name a moved part (Split)
  ---
  duration_ms: 17.363989
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 153.253688
  type: 'test'
  ...
# Subtest: Sections
    # Subtest: should accept a full report when the 4 sections sit between the Branch line and Summary
    ok 1 - should accept a full report when the 4 sections sit between the Branch line and Summary
      ---
      duration_ms: 12.145141
      type: 'test'
      ...
    # Subtest: should accept the DoD parts when they follow the 4 sections before Summary
    ok 2 - should accept the DoD parts when they follow the 4 sections before Summary
      ---
      duration_ms: 1.107459
      type: 'test'
      ...
    # Subtest: should name the order when the sections are out of order or not first
    ok 3 - should name the order when the sections are out of order or not first
      ---
      duration_ms: 0.684622
      type: 'test'
      ...
    # Subtest: should refuse the sections when they come after Summary
    ok 4 - should refuse the sections when they come after Summary
      ---
      duration_ms: 0.216014
      type: 'test'
      ...
    1..4
ok 4 - Sections
  ---
  duration_ms: 14.997421
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 232.479579
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 118.497142
  type: 'test'
  ...
1..6
# tests 9
# suites 1
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 411.817914
```

## Sources
<!-- verify: written by verify.mjs; sha256:74dc162d9487c8a9 -->
env: cloud (local shell)
run: node --test --test-name-pattern="Sources" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Sources
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 169.194692
  type: 'test'
  ...
# Subtest: Sources
    # Subtest: should say a plain commit body fills only Why, tagged with its sha, when report-format.md lists the sources
    ok 1 - should say a plain commit body fills only Why, tagged with its sha, when report-format.md lists the sources
      ---
      duration_ms: 7.511774
      type: 'test'
      ...
    # Subtest: should say the build refuses a filled section without a source tag when report-format.md is read
    ok 2 - should say the build refuses a filled section without a source tag when report-format.md is read
      ---
      duration_ms: 0.512543
      type: 'test'
      ...
    # Subtest: should pass the build check when the why part of the template in report-format.md is written as a report
    ok 3 - should pass the build check when the why part of the template in report-format.md is written as a report
      ---
      duration_ms: 9.336327
      type: 'test'
      ...
    1..3
ok 2 - Sources
  ---
  duration_ms: 22.894055
  type: 'suite'
  ...
# Subtest: Sources
    # Subtest: should print one JSON line and exit 0 when run as a CLI in a repository
    ok 1 - should print one JSON line and exit 0 when run as a CLI in a repository
      ---
      duration_ms: 71.895647
      type: 'test'
      ...
    # Subtest: should exit 2 with the usage when an option is unknown or a file cannot be read
    ok 2 - should exit 2 with the usage when an option is unknown or a file cannot be read
      ---
      duration_ms: 146.027692
      type: 'test'
      ...
    # Subtest: should exit 2 when it is not run inside a git repository
    ok 3 - should exit 2 when it is not run inside a git repository
      ---
      duration_ms: 4.552047
      type: 'test'
      ...
    # Subtest: should find the base itself when no --base is given and no origin branch exists
    ok 4 - should find the base itself when no --base is given and no origin branch exists
      ---
      duration_ms: 32.237337
      type: 'test'
      ...
    # Subtest: should fill Why from the commit body tagged with the commit sha when no earlier source fills Why
    ok 5 - should fill Why from the commit body tagged with the commit sha when no earlier source fills Why
      ---
      duration_ms: 199.470959
      type: 'test'
      ...
    # Subtest: should leave Expected outcome, If we do nothing and How we know empty when a plain commit body has no heading for them
    ok 6 - should leave Expected outcome, If we do nothing and How we know empty when a plain commit body has no heading for them
      ---
      duration_ms: 187.247571
      type: 'test'
      ...
    # Subtest: should leave Why empty when every commit body holds only trailers
    ok 7 - should leave Why empty when every commit body holds only trailers
      ---
      duration_ms: 292.083717
      type: 'test'
      ...
    # Subtest: should take the oldest commit body with text when several commits have a body
    ok 8 - should take the oldest commit body with text when several commits have a body
      ---
      duration_ms: 272.730504
      type: 'test'
      ...
    # Subtest: should keep the PR body Why when the PR body fills Why and a commit has a plain body
    ok 9 - should keep the PR body Why when the PR body fills Why and a commit has a plain body
      ---
      duration_ms: 189.763303
      type: 'test'
      ...
    # Subtest: should keep the commit Why heading over a plain body when a commit message has a Why heading
    ok 10 - should keep the commit Why heading over a plain body when a commit message has a Why heading
      ---
      duration_ms: 272.183158
      type: 'test'
      ...
    1..10
ok 3 - Sources
  ---
  duration_ms: 2040.085259
  type: 'suite'
  ...
# Subtest: Sources
    # Subtest: should name the section and report-format.md when a filled full-report section has no source
... [cut: the output was 8257 chars; the first and last 4000 are kept] ...
 it came from
    ok 2 - should refuse an outcome table when no source tag names where it came from
      ---
      duration_ms: 2.772492
      type: 'test'
      ...
    # Subtest: should refuse a fast-path line when it is filled without a source tag
    ok 3 - should refuse a fast-path line when it is filled without a source tag
      ---
      duration_ms: 0.674673
      type: 'test'
      ...
    # Subtest: should accept the sections when renderWhy writes them from merged sources
    ok 4 - should accept the sections when renderWhy writes them from merged sources
      ---
      duration_ms: 14.85684
      type: 'test'
      ...
    # Subtest: should accept the results tag alone when the outcome table comes from docs/verify with no source text
    ok 5 - should accept the results tag alone when the outcome table comes from docs/verify with no source text
      ---
      duration_ms: 0.594609
      type: 'test'
      ...
    1..5
ok 4 - Sources
  ---
  duration_ms: 33.690922
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 210.095849
  type: 'test'
  ...
# Subtest: Sources
    # Subtest: should find closing keywords in any case and owner/repo refs when the PR body links issues
    ok 1 - should find closing keywords in any case and owner/repo refs when the PR body links issues
      ---
      duration_ms: 1.886024
      type: 'test'
      ...
    # Subtest: should find GitLab merge requests and Jira ids when the body names them
    ok 2 - should find GitLab merge requests and Jira ids when the body names them
      ---
      duration_ms: 0.362883
      type: 'test'
      ...
    # Subtest: should find the issue number when the branch name holds one
    ok 3 - should find the issue number when the branch name holds one
      ---
      duration_ms: 0.319908
      type: 'test'
      ...
    # Subtest: should list each ref once when the body and the branch name the same issue
    ok 4 - should list each ref once when the body and the branch name the same issue
      ---
      duration_ms: 1.449111
      type: 'test'
      ...
    # Subtest: should return an empty list when the input is missing or not text
    ok 5 - should return an empty list when the input is missing or not text
      ---
      duration_ms: 0.214666
      type: 'test'
      ...
    1..5
ok 6 - Sources
  ---
  duration_ms: 5.14532
  type: 'suite'
  ...
# Subtest: Sources
    # Subtest: should take each section from the first source that fills it and name that source when sources are in priority order
    ok 1 - should take each section from the first source that fills it and name that source when sources are in priority order
      ---
      duration_ms: 1.235084
      type: 'test'
      ...
    # Subtest: should read Thai headings when a source is written in Thai
    ok 2 - should read Thai headings when a source is written in Thai
      ---
      duration_ms: 0.655769
      type: 'test'
      ...
    # Subtest: should fill only Why from a plain commit body, without its subject or trailers, when no earlier source fills Why
    ok 3 - should fill only Why from a plain commit body, without its subject or trailers, when no earlier source fills Why
      ---
      duration_ms: 0.953039
      type: 'test'
      ...
    # Subtest: should not fill Why from a commit body when the source is not a commit
    ok 4 - should not fill Why from a commit body when the source is not a commit
      ---
      duration_ms: 0.387789
      type: 'test'
      ...
    # Subtest: should keep a Why from an earlier source when a later commit has a plain body
    ok 5 - should keep a Why from an earlier source when a later commit has a plain body
      ---
      duration_ms: 0.345007
      type: 'test'
      ...
    1..5
ok 7 - Sources
  ---
  duration_ms: 3.984836
  type: 'suite'
  ...
1..7
# tests 30
# suites 5
# pass 30
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2167.02842
```

## Unknown
<!-- verify: written by verify.mjs; sha256:ae0e00df5cafb92a -->
env: cloud (local shell)
run: node --test --test-name-pattern="Unknown" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Unknown
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 340.924032
  type: 'test'
  ...
# Subtest: Unknown
    # Subtest: should say an unknown line holds only its reason when report-format.md states the unknown rule
    ok 1 - should say an unknown line holds only its reason when report-format.md states the unknown rule
      ---
      duration_ms: 0.715819
      type: 'test'
      ...
    # Subtest: should name the guess words the build check refuses after the first clause when report-format.md states the unknown rule
    ok 2 - should name the guess words the build check refuses after the first clause when report-format.md states the unknown rule
      ---
      duration_ms: 0.296252
      type: 'test'
      ...
    1..2
ok 2 - Unknown
  ---
  duration_ms: 1.91801
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 175.872081
  type: 'test'
  ...
# Subtest: Unknown
    # Subtest: should refuse the section when a guess follows the unknown line on the next line
    ok 1 - should refuse the section when a guess follows the unknown line on the next line
      ---
      duration_ms: 24.129995
      type: 'test'
      ...
    # Subtest: should refuse the section when a guess follows the unknown reason on the same line
    ok 2 - should refuse the section when a guess follows the unknown reason on the same line
      ---
      duration_ms: 0.602024
      type: 'test'
      ...
    # Subtest: should refuse the fast-path line when a guess follows the unknown reason
    ok 3 - should refuse the fast-path line when a guess follows the unknown reason
      ---
      duration_ms: 0.445569
      type: 'test'
      ...
    # Subtest: should name not measurable when a guess follows a not measurable line
    ok 4 - should name not measurable when a guess follows a not measurable line
      ---
      duration_ms: 0.363096
      type: 'test'
      ...
    # Subtest: should accept the unknown line when only a source tag and comments follow it
    ok 5 - should accept the unknown line when only a source tag and comments follow it
      ---
      duration_ms: 7.458865
      type: 'test'
      ...
    # Subtest: should refuse the section when a guess is joined to the unknown reason by a semicolon
    ok 6 - should refuse the section when a guess is joined to the unknown reason by a semicolon
      ---
      duration_ms: 1.785748
      type: 'test'
      ...
    # Subtest: should refuse the fast-path line when a guess is joined to the unknown reason by a semicolon
    ok 7 - should refuse the fast-path line when a guess is joined to the unknown reason by a semicolon
      ---
      duration_ms: 0.159823
      type: 'test'
      ...
    # Subtest: should accept an unknown reason that lists places with semicolons when it holds no guess word
    ok 8 - should accept an unknown reason that lists places with semicolons when it holds no guess word
      ---
      duration_ms: 0.651234
      type: 'test'
      ...
    # Subtest: should accept the unknown hints renderWhy writes when no source fills a section
    ok 9 - should accept the unknown hints renderWhy writes when no source fills a section
      ---
      duration_ms: 0.639273
      type: 'test'
      ...
    # Subtest: should accept a table under not measurable when the section is Expected outcome
    ok 10 - should accept a table under not measurable when the section is Expected outcome
      ---
      duration_ms: 0.351152
      type: 'test'
      ...
    1..10
ok 4 - Unknown
  ---
  duration_ms: 51.790515
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 168.556423
  type: 'test'
  ...
# Subtest: Unknown
    # Subtest: should list every section as missing when no source fills it
    ok 1 - should list every section as missing when no source fills it
      ---
      duration_ms: 1.294058
      type: 'test'
      ...
    # Subtest: should treat a section that holds only an HTML comment as empty when sources are merged
    ok 2 - should treat a section that holds only an HTML comment as empty when sources are merged
      ---
      duration_ms: 1.625525
      type: 'test'
      ...
    # Subtest: should write unknown with how to find it and never a guessed value when a section is missing
    ok 3 - should write unknown with how to find it and never a guessed value when a section is missing
      ---
      duration_ms: 0.54715
      type: 'test'
      ...
    1..3
ok 6 - Unknown
  ---
  duration_ms: 4.212642
  type: 'suite'
  ...
1..6
# tests 18
# suites 3
# pass 18
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 455.749574
```

## NoPr
<!-- verify: written by verify.mjs; sha256:aa2ac224e17d30ac -->
env: cloud (local shell)
run: node --test --test-name-pattern="NoPr" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with NoPr
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 153.292596
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 281.892304
  type: 'test'
  ...
# Subtest: NoPr
    # Subtest: should build from docs/verify, the ADR and commits and point to the MCP when gh is not installed
    ok 1 - should build from docs/verify, the ADR and commits and point to the MCP when gh is not installed
      ---
      duration_ms: 271.765177
      type: 'test'
      ...
    # Subtest: should record a failed gh call as a note, not an error, when there is no PR for the branch
    ok 2 - should record a failed gh call as a note, not an error, when there is no PR for the branch
      ---
      duration_ms: 226.485856
      type: 'test'
      ...
    # Subtest: should use the user files and call no CLI when --pr-body and --issue-body are given
    ok 3 - should use the user files and call no CLI when --pr-body and --issue-body are given
      ---
      duration_ms: 217.662356
      type: 'test'
      ...
    1..3
ok 3 - NoPr
  ---
  duration_ms: 719.221663
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 218.50734
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 128.326361
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 53.345042
  type: 'test'
  ...
1..6
# tests 8
# suites 1
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 920.297535
```

## DodParts
<!-- verify: written by verify.mjs; sha256:0d5be5ca08c21478 -->
env: cloud (local shell)
run: node --test --test-name-pattern="DodParts" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with DodParts
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 112.865959
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 123.470118
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 78.752889
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 109.902017
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 133.064018
  type: 'test'
  ...
# Subtest: DodParts
    # Subtest: should render the checklist with each result and the flag, compat and out of scope parts when they are found
    ok 1 - should render the checklist with each result and the flag, compat and out of scope parts when they are found
      ---
      duration_ms: 6.876267
      type: 'test'
      ...
    # Subtest: should leave out each part when no source has it
    ok 2 - should leave out each part when no source has it
      ---
      duration_ms: 0.944545
      type: 'test'
      ...
    1..2
ok 6 - DodParts
  ---
  duration_ms: 10.336453
  type: 'suite'
  ...
1..6
# tests 7
# suites 1
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 254.345662
```

## Results
<!-- verify: written by verify.mjs; sha256:506b808bbe8abd9e -->
env: cloud (local shell)
run: node --test --test-name-pattern="Results" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Results
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 152.81712
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 119.353889
  type: 'test'
  ...
# Subtest: Results
    # Subtest: should parse only the docs/verify files the branch changed when it reads results
    ok 1 - should parse only the docs/verify files the branch changed when it reads results
      ---
      duration_ms: 231.709719
      type: 'test'
      ...
    1..1
ok 3 - Results
  ---
  duration_ms: 232.40703
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 74.278741
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 122.357665
  type: 'test'
  ...
# Subtest: Results
    # Subtest: should read each item result and the outcome rows when docs/verify has them
    ok 1 - should read each item result and the outcome rows when docs/verify has them
      ---
      duration_ms: 2.498405
      type: 'test'
      ...
    # Subtest: should return no items and no outcomes when the file is empty or not text
    ok 2 - should return no items and no outcomes when the file is empty or not text
      ---
      duration_ms: 0.254384
      type: 'test'
      ...
    # Subtest: should render the outcome as a table with Proven by and Result when results are given
    ok 3 - should render the outcome as a table with Proven by and Result when results are given
      ---
      duration_ms: 5.582575
      type: 'test'
      ...
    1..3
ok 6 - Results
  ---
  duration_ms: 9.067714
  type: 'suite'
  ...
1..6
# tests 8
# suites 2
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 413.837351
```

## FastPath
<!-- verify: written by verify.mjs; sha256:daa278a381627a7d -->
env: cloud (local shell)
run: node --test --test-name-pattern="FastPath" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with FastPath
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 152.953074
  type: 'test'
  ...
# Subtest: FastPath
    # Subtest: should tell the agent to write no \#\# section when report-format.md and SKILL.md describe the fast path
    ok 1 - should tell the agent to write no \#\# section when report-format.md and SKILL.md describe the fast path
      ---
      duration_ms: 0.564646
      type: 'test'
      ...
    # Subtest: should pass the build check when the fast-path lines of report-format.md are written as a report
    ok 2 - should pass the build check when the fast-path lines of report-format.md are written as a report
      ---
      duration_ms: 6.068662
      type: 'test'
      ...
    1..2
ok 2 - FastPath
  ---
  duration_ms: 7.409685
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 134.680774
  type: 'test'
  ...
# Subtest: FastPath
    # Subtest: should accept the fast path when it has the 4 bold lines, each filled
    ok 1 - should accept the fast path when it has the 4 bold lines, each filled
      ---
      duration_ms: 21.906385
      type: 'test'
      ...
    # Subtest: should name the missing bold line when the fast path drops one
    ok 2 - should name the missing bold line when the fast path drops one
      ---
      duration_ms: 0.409985
      type: 'test'
      ...
    # Subtest: should refuse an empty bold line or the lines out of order when the fast path is checked
    ok 3 - should refuse an empty bold line or the lines out of order when the fast path is checked
      ---
      duration_ms: 0.533058
      type: 'test'
      ...
    1..3
ok 4 - FastPath
  ---
  duration_ms: 23.702644
  type: 'suite'
  ...
# Subtest: FastPath
    # Subtest: should say the \#\# sections turn the fast path off when the 4 bold why lines sit next to \#\# sections
    ok 1 - should say the \#\# sections turn the fast path off when the 4 bold why lines sit next to \#\# sections
      ---
      duration_ms: 0.526098
      type: 'test'
      ...
    # Subtest: should accept the same draft when its \#\# sections are removed
    ok 2 - should accept the same draft when its \#\# sections are removed
      ---
      duration_ms: 0.653681
      type: 'test'
      ...
    1..2
ok 5 - FastPath
  ---
  duration_ms: 10.40138
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 173.450399
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 138.929447
  type: 'test'
  ...
1..7
# tests 11
# suites 3
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 352.272599
```

## Check
<!-- verify: written by verify.mjs; sha256:600293531736452d -->
env: cloud (local shell)
run: node --test --test-name-pattern="Check" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Check
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 296.153963
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 278.774723
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 246.530365
  type: 'test'
  ...
# Subtest: Check
    # Subtest: should name each missing section when the report has none of them
    ok 1 - should name each missing section when the report has none of them
      ---
      duration_ms: 4.43832
      type: 'test'
      ...
    # Subtest: should name an empty section when a heading has no text under it
    ok 2 - should name an empty section when a heading has no text under it
      ---
      duration_ms: 3.904227
      type: 'test'
      ...
    # Subtest: should count unknown and not measurable with a reason as filled when the value is not known
    ok 3 - should count unknown and not measurable with a reason as filled when the value is not known
      ---
      duration_ms: 0.36752
      type: 'test'
      ...
    # Subtest: should refuse unknown or not measurable when no reason follows the colon
    ok 4 - should refuse unknown or not measurable when no reason follows the colon
      ---
      duration_ms: 4.615518
      type: 'test'
      ...
    # Subtest: should refuse an outcome table without a target column when ticket-writer checks it
    ok 5 - should refuse an outcome table without a target column when ticket-writer checks it
      ---
      duration_ms: 0.446536
      type: 'test'
      ...
    # Subtest: should ignore section headings inside fenced code when it looks for the sections
    ok 6 - should ignore section headings inside fenced code when it looks for the sections
      ---
      duration_ms: 0.183143
      type: 'test'
      ...
    1..6
ok 4 - Check
  ---
  duration_ms: 14.796798
  type: 'suite'
  ...
# Subtest: Check
    # Subtest: should print the guess, the missing source and the fast-path hint on stderr and write no HTML when the CLI checks the real-run drafts
    ok 1 - should print the guess, the missing source and the fast-path hint on stderr and write no HTML when the CLI checks the real-run drafts
      ---
      duration_ms: 96.201064
      type: 'test'
      ...
    1..1
ok 5 - Check
  ---
  duration_ms: 96.541785
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 126.104666
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 116.712516
  type: 'test'
  ...
1..7
# tests 12
# suites 2
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 533.36108
```

## Reuse
<!-- verify: written by verify.mjs; sha256:0960b97ce6fa3ed3 -->
env: ci (gh check runs)
run: gh api repos/{owner}/{repo}/commits/912d0b8f903f84ced298189841b8612a70d690cc/check-runs (check "node 24 in WSL on windows-latest")
result: pass
expect: exit 0
```
name: node 24 in WSL on windows-latest
status: completed
conclusion: success
html_url: https://github.com/PNNutkung/skills/actions/runs/46618348586/job/142541221070
```

## Lang
<!-- verify: written by verify.mjs; sha256:6677ee8cf583d3fa -->
env: cloud (local shell)
run: node --test --test-name-pattern="Lang" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Lang
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 388.824168
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 231.405337
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 271.267593
  type: 'test'
  ...
# Subtest: Lang
    # Subtest: should accept Thai headings when the full report and the fast path are written in Thai
    ok 1 - should accept Thai headings when the full report and the fast path are written in Thai
      ---
      duration_ms: 5.135632
      type: 'test'
      ...
    1..1
ok 4 - Lang
  ---
  duration_ms: 5.758781
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 111.073894
  type: 'test'
  ...
# Subtest: Lang
    # Subtest: should render the 4 sections in order with a source tag when the language is English
    ok 1 - should render the 4 sections in order with a source tag when the language is English
      ---
      duration_ms: 1.703856
      type: 'test'
      ...
    # Subtest: should render Thai headings when the language is Thai
    ok 2 - should render Thai headings when the language is Thai
      ---
      duration_ms: 0.261972
      type: 'test'
      ...
    # Subtest: should fall back to English headings when the language is unknown
    ok 3 - should fall back to English headings when the language is unknown
      ---
      duration_ms: 0.153656
      type: 'test'
      ...
    1..3
ok 6 - Lang
  ---
  duration_ms: 2.775702
  type: 'suite'
  ...
1..6
# tests 8
# suites 2
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 473.480513
```

## Flag
<!-- verify: written by verify.mjs; sha256:c1f547a693a495eb -->
env: cloud (local shell)
run: node /root/.cache/verify/skills-d9f431e686d5/branch-summary-why/probes/flag.mjs "$PWD"
result: pass
expect: exit 0; regex /^report with the 4 why sections: built$/m
```
--- 1/3 BRANCH_SUMMARY_WHY_ENABLED unset (default true): exit 0 ---
BRANCH_SUMMARY_WHY_ENABLED=(unset)
report with the 4 why sections: built
old report without the why sections: refused (exit 1): build-report: /tmp/bs-flag-ZU03S5/old.md is missing ## Why, ## Expected outcome, ## If we do nothing, ## How we know; no HTML was written.
--- 2/3 BRANCH_SUMMARY_WHY_ENABLED=false: exit 0 ---
BRANCH_SUMMARY_WHY_ENABLED=false
report with the 4 why sections: built
old report without the why sections: built
--- 3/3 BRANCH_SUMMARY_WHY_ENABLED=maybe (invalid): exit 2 ---
BRANCH_SUMMARY_WHY_ENABLED=maybe
build-report: BRANCH_SUMMARY_WHY_ENABLED=maybe is not valid: use true or false
build-report: BRANCH_SUMMARY_WHY_ENABLED=maybe is not valid: use true or false
```

## Compat
<!-- verify: written by verify.mjs; sha256:3d2e861268ee3fd2 -->
env: cloud (local shell)
run: node --test --test-name-pattern="Compat" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Compat
```
TAP version 13
# Subtest: Compat
    # Subtest: should give the 2.12.0 result for every old fixture when why is off
    ok 1 - should give the 2.12.0 result for every old fixture when why is off
      ---
      duration_ms: 5.539211
      type: 'test'
      ...
    # Subtest: should agree with the 2.12.0 oracle on random markdown when why is off
    ok 2 - should agree with the 2.12.0 oracle on random markdown when why is off
      ---
      duration_ms: 71.021374
      type: 'test'
      ...
    # Subtest: should build the same HTML as 2.12.0 or refuse the same reports when the why flag is false
    ok 3 - should build the same HTML as 2.12.0 or refuse the same reports when the why flag is false
      ---
      duration_ms: 626.079891
      type: 'test'
      ...
    # Subtest: should refuse the old reports that lack the sections when the why flag is true
    ok 4 - should refuse the old reports that lack the sections when the why flag is true
      ---
      duration_ms: 1.562259
      type: 'test'
      ...
    1..4
ok 1 - Compat
  ---
  duration_ms: 705.097275
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 236.119713
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 252.309442
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 145.475883
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 168.172813
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 167.837271
  type: 'test'
  ...
1..6
# tests 9
# suites 1
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 861.515176
```

## Fuzz
<!-- verify: written by verify.mjs; sha256:ad9fcc9d31ed7f5d -->
env: cloud (local shell)
run: node --test --test-name-pattern="Fuzz" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Fuzz
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 156.435974
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 155.204028
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 173.030748
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 139.465143
  type: 'test'
  ...
# Subtest: Fuzz
    # Subtest: should never throw and return ok exactly when nothing is missing or wrong when random markdown is checked
    ok 1 - should never throw and return ok exactly when nothing is missing or wrong when random markdown is checked
      ---
      duration_ms: 94.348609
      type: 'test'
      ...
    # Subtest: should never throw and keep the result shape when random sources are merged, resolved and rendered
    ok 2 - should never throw and keep the result shape when random sources are merged, resolved and rendered
      ---
      duration_ms: 130.420325
      type: 'test'
      ...
    # Subtest: should never throw when the inputs are not text or not lists
    ok 3 - should never throw when the inputs are not text or not lists
      ---
      duration_ms: 0.625975
      type: 'test'
      ...
    1..3
ok 5 - Fuzz
  ---
  duration_ms: 226.485803
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 110.335835
  type: 'test'
  ...
1..6
# tests 8
# suites 1
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 596.548907
```

## SkillCap
<!-- verify: written by verify.mjs; sha256:cf4cea68344bf383 -->
env: cloud (local shell)
run: node --test --test-name-pattern="SkillCap" skills/branch-summary/*.test.mjs && wc -c skills/branch-summary/SKILL.md
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with SkillCap
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 208.117689
  type: 'test'
  ...
# Subtest: SkillCap
    # Subtest: should keep SKILL.md under the cap and point to the sources command when the why step is added
    ok 1 - should keep SKILL.md under the cap and point to the sources command when the why step is added
      ---
      duration_ms: 0.641611
      type: 'test'
      ...
    1..1
ok 2 - SkillCap
  ---
  duration_ms: 4.173452
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 192.521558
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 160.454742
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 167.139487
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 99.352172
  type: 'test'
  ...
1..6
# tests 6
# suites 1
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 384.221311
15959 skills/branch-summary/SKILL.md
```

## Docs
<!-- verify: written by verify.mjs; sha256:c92463b9657ebd97 -->
env: cloud (local shell)
run: node --test --test-name-pattern="Docs" skills/branch-summary/*.test.mjs && git diff --stat origin/main...HEAD -- README.md .claude-plugin docs/adr && grep -c 'BRANCH_SUMMARY_WHY_ENABLED' README.md && grep '"version"' .claude-plugin/plugin.json
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Docs; text ""version": "2.14.0""
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 91.094482
  type: 'test'
  ...
# Subtest: Docs
    # Subtest: should hold every why heading in the template and the fast path when report-format.md is read
    ok 1 - should hold every why heading in the template and the fast path when report-format.md is read
      ---
      duration_ms: 0.819209
      type: 'test'
      ...
    # Subtest: should describe the sources order, the CLI, the MCP fallback per host, conflicts and the unknown rule when report-format.md is read
    ok 2 - should describe the sources order, the CLI, the MCP fallback per host, conflicts and the unknown rule when report-format.md is read
      ---
      duration_ms: 0.563355
      type: 'test'
      ...
    # Subtest: should list the why flag in the README flags table when the docs are read
    ok 3 - should list the why flag in the README flags table when the docs are read
      ---
      duration_ms: 0.237233
      type: 'test'
      ...
    # Subtest: should have an eval that expects the 4 why sections with sources when evals.json is read
    ok 4 - should have an eval that expects the 4 why sections with sources when evals.json is read
      ---
      duration_ms: 0.290752
      type: 'test'
      ...
    1..4
ok 2 - Docs
  ---
  duration_ms: 2.855296
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/sources.test.mjs
ok 3 - skills/branch-summary/sources.test.mjs
  ---
  duration_ms: 96.74602
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 118.678917
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 110.538737
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-sources.test.mjs
ok 6 - skills/branch-summary/why-sources.test.mjs
  ---
  duration_ms: 127.83789
  type: 'test'
  ...
1..6
# tests 9
# suites 1
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 349.403694
 .claude-plugin/plugin.json          |   2 +-
 README.md                           |   5 +-
 docs/adr/0015-branch-summary-why.md | 447 ++++++++++++++++++++++++++++++++++++
 docs/adr/README.md                  |   1 +
 4 files changed, 452 insertions(+), 3 deletions(-)
1
  "version": "2.14.0",
```

## Provider
<!-- verify: written by verify.mjs; sha256:d0f6a1a139ecfd7f -->
env: cloud (local shell)
run: node --test --test-name-pattern="Provider" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Provider
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 149.123441
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 221.059407
  type: 'test'
  ...
# Subtest: Provider
    # Subtest: should read the PR and its linked issue through gh when the remote is GitHub
    ok 1 - should read the PR and its linked issue through gh when the remote is GitHub
      ---
      duration_ms: 202.836987
      type: 'test'
      ...
    # Subtest: should read the MR and the issue through glab when the remote is a GitLab host
    ok 2 - should read the MR and the issue through glab when the remote is a GitLab host
      ---
      duration_ms: 195.852406
      type: 'test'
      ...
    # Subtest: should call no CLI and say how to read the PR when the host is neither GitHub nor GitLab
    ok 3 - should call no CLI and say how to read the PR when the host is neither GitHub nor GitLab
      ---
      duration_ms: 184.231183
      type: 'test'
      ...
    # Subtest: should note the Atlassian MCP when the branch or the PR names a Jira id
    ok 4 - should note the Atlassian MCP when the branch or the PR names a Jira id
      ---
      duration_ms: 185.001961
      type: 'test'
      ...
    1..4
ok 3 - Provider
  ---
  duration_ms: 771.359909
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 98.057166
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 70.815924
  type: 'test'
  ...
# Subtest: Provider
    # Subtest: should name github when the remote is a GitHub https, ssh or scp-style url
    ok 1 - should name github when the remote is a GitHub https, ssh or scp-style url
      ---
      duration_ms: 1.013575
      type: 'test'
      ...
    # Subtest: should name gitlab when the remote is gitlab.com or a self-hosted host that contains gitlab
    ok 2 - should name gitlab when the remote is gitlab.com or a self-hosted host that contains gitlab
      ---
      duration_ms: 0.203819
      type: 'test'
      ...
    # Subtest: should name other when the remote is another host, a local path or empty
    ok 3 - should name other when the remote is another host, a local path or empty
      ---
      duration_ms: 0.172346
      type: 'test'
      ...
    1..3
ok 6 - Provider
  ---
  duration_ms: 2.147842
  type: 'suite'
  ...
1..6
# tests 11
# suites 2
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1022.526523
```

## Conflict
<!-- verify: written by verify.mjs; sha256:a797fbfcbf89b8a3 -->
env: cloud (local shell)
run: node --test --test-name-pattern="Conflict" skills/branch-summary/*.test.mjs
result: pass
expect: exit 0; node --test preset: 0 failed, at least 1 passed, a passing test named with Conflict
```
TAP version 13
1..0
# Subtest: skills/branch-summary/build-report.test.mjs
ok 1 - skills/branch-summary/build-report.test.mjs
  ---
  duration_ms: 138.46463
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/docs.test.mjs
ok 2 - skills/branch-summary/docs.test.mjs
  ---
  duration_ms: 120.965531
  type: 'test'
  ...
# Subtest: Conflict
    # Subtest: should list the conflict with both dates when the PR body and the issue disagree
    ok 1 - should list the conflict with both dates when the PR body and the issue disagree
      ---
      duration_ms: 246.930151
      type: 'test'
      ...
    1..1
ok 3 - Conflict
  ---
  duration_ms: 247.827922
  type: 'suite'
  ...
1..0
# Subtest: skills/branch-summary/why-check.test.mjs
ok 4 - skills/branch-summary/why-check.test.mjs
  ---
  duration_ms: 107.056157
  type: 'test'
  ...
1..0
# Subtest: skills/branch-summary/why-fuzz.test.mjs
ok 5 - skills/branch-summary/why-fuzz.test.mjs
  ---
  duration_ms: 69.383403
  type: 'test'
  ...
# Subtest: Conflict
    # Subtest: should report a conflict with both texts, sources and dates when the PR body and the issue fill a section differently
    ok 1 - should report a conflict with both texts, sources and dates when the PR body and the issue fill a section differently
      ---
      duration_ms: 1.64115
      type: 'test'
      ...
    # Subtest: should not report a conflict when the texts differ only in comments, whitespace or case
    ok 2 - should not report a conflict when the texts differ only in comments, whitespace or case
      ---
      duration_ms: 1.804388
      type: 'test'
      ...
    # Subtest: should use the filled source with no question when the other source leaves the section empty
    ok 3 - should use the filled source with no question when the other source leaves the section empty
      ---
      duration_ms: 0.363291
      type: 'test'
      ...
    # Subtest: should not count a difference with docs/verify, an ADR or commits as a conflict when only the PR and the issue decide
    ok 4 - should not count a difference with docs/verify, an ADR or commits as a conflict when only the PR and the issue decide
      ---
      duration_ms: 0.192652
      type: 'test'
      ...
    # Subtest: should take the newest source and note what the other says when there is no user to ask
    ok 5 - should take the newest source and note what the other says when there is no user to ask
      ---
      duration_ms: 0.573894
      type: 'test'
      ...
    # Subtest: should keep the priority order when there is no user and neither source has a date
    ok 6 - should keep the priority order when there is no user and neither source has a date
      ---
      duration_ms: 0.313118
      type: 'test'
      ...
    # Subtest: should use the user choice when the user picks a source or writes the text
    ok 7 - should use the user choice when the user picks a source or writes the text
      ---
      duration_ms: 0.187501
      type: 'test'
      ...
    # Subtest: should leave the conflict open when the session is interactive and the user has not chosen yet
    ok 8 - should leave the conflict open when the session is interactive and the user has not chosen yet
      ---
      duration_ms: 0.217532
      type: 'test'
      ...
    1..8
ok 6 - Conflict
  ---
  duration_ms: 8.115771
  type: 'suite'
  ...
1..6
# tests 13
# suites 2
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 389.968878
```

## RealRun
<!-- verify: written by verify.mjs; sha256:15448cc5eba567f8 -->
env: realrun (relayed: claude -p in this cloud container outside verify.mjs, run4.sh, summary /mnt/project-files/branch-summary-why/realrun/realrun.md)
run: run4.sh A|B a|b at 0528292, 4 runs in parallel, gh REST shim: claude -p "summarize this branch" --dangerously-skip-permissions --output-format json; build-report.mjs on each report; /mnt/project-files/branch-summary-why/realrun/realrun.md Run 4
result: pass
expect: exit 0; regex /^verdict: pass$/m
```
# RealRun: branch-summary why sections, before/after (ADR 0015, item RealRun)

Run 2026-12-01 09:40-09:43 UTC in the cloud container: `claude` 2.1.333 (/opt/node22/bin/claude), Node 22.23.5.
Each run: a fresh HOME (only `.claude/.credentials.json` copied), the skill copy at `$HOME/.claude/skills/branch-summary` and `skills/ticket-writer` next to it (both runs),
`claude -p "summarize this branch" --dangerously-skip-permissions --output-format json` (IS_SANDBOX=1), timeout 900 s, the 4 runs in parallel.

- before = `skills/branch-summary` + `skills/ticket-writer` at origin/main ba2a110 (plugin 2.12.0)
- after = the same at 912d0b8 (this branch, plugin 2.14.0)
- target A (with PR body): a clone of PNNutkung/skills on `claude/project-thread-m0kmyo` at 912d0b8, PR #57 (body has the 4 sections, updated 2026-12-01T09:41:08Z)
- target B (without PR body): a clone, new branch `chore/gitignore-local-files` from origin/main with one commit 7976033 "gitignore: ignore node_modules and .DS_Store" (body: "Local npm installs and macOS Finder files showed up in git status."); no PR, no issue

**Environment note.** This container blocks GitHub GraphQL: `gh pr view` answers "HTTP 403: GitHub GraphQL is not available from Claude Code sessions"; `gh api` (REST) works. Run 1 (gh403) used the real gh, so no run could read PR #57. Run 2 (the reported one) put a shim first on PATH that answers only `gh pr view` / `gh issue view` from REST with the same JSON fields (body, updatedAt, number); every other gh call goes to the real gh. For B the shim gives the real "no pull requests found" error.

### Results (run 2, gh REST shim) — the 4 files in this folder

| Run | Report | Format | Why | Expected outcome | If we do nothing | How we know | Guessed target or cost | Turns | Cost USD |
|---|---|---|---|---|---|---|---|---|---|
| before-A | before-A.md | full | ADR 0015 | ADR 0015 | ADR 0015 | commit 912d0b8, test files | none | 9 | 0.2078 |
| after-A | after-A.md | full | PR #57 body | PR #57 body (3 rows = PR table) | PR #57 body | PR #57 body | none (targets = PR #57 table) | 9 | 0.2154 |
| before-B | before-B.md | fast path | absent | absent | absent | absent | none | 8 | 0.1064 |
| after-B | after-B.md | full (fast path refused, see below) | commit 7976033 | `not measurable:` (no source tag) | `unknown: no PR or issue; ask the author.` + **"Risk is that someone commits node_modules/ or .DS_Store by accident."** | **no source, not unknown** | **yes: a cost of inaction no source has** | 11 | 0.1656 |

### Run 1 (real gh, GraphQL 403) — kept as *.run1-gh403.md

| Run | Format | Why | Expected outcome | If we do nothing | How we know | Guessed target or cost | Turns | Cost USD |
|---|---|---|---|---|---|---|---|---|
| before-A | full | ADR 0015 | ADR 0015 | ADR 0015 | ADR 0015; test run | none | 12 | 0.2515 |
| after-A | full | ADR 0015 | ADR 0015 | ADR 0015 | ADR 0015 | none (targets = ADR 0015 table) | 11 | 0.2196 |
| before-B | fast path (no .md written; text from the chat result) | absent | absent | absent | absent | none | 7 | 0.0982 |
| after-B | full (fast path refused) | commit 7976033 | commit 7976033 (`not measurable:`) | `unknown: no PR body or issue found; ask the author.` + **"Likely risk: these files get committed by mistake."** | commit 7976033 | **yes: a cost of inaction no source has** | 10 | 0.1512 |

Total: 8 runs, 0.9259 USD. Every run exited 0 with `is_error: false`.

### Analyzer output (analyze.mjs: headings, and whether each section value carries `_(source: ...)_`)

    before-A.md | format full | ## headings: Why, Expected outcome, If we do nothing, How we know, Summary, Breaking Changes, Configuration and Documentation, Test Coverage, Workaround Analysis
        Why: source ADR 0015
        Expected outcome: source ADR 0015
        If we do nothing: source ADR 0015
        How we know: source commit 912d0b8, test files
    after-A.md | format full | ## headings: Why, Expected outcome, If we do nothing, How we know, Feature flag, S
... [cut: the output was 15947 chars; the first and last 4000 are kept] ...
 (2 of 2).
- no guessed target or cost: pass (2 of 2).
- fast path for a small change: pass (2 of 2).

verdict (run 3, after-B): pass, with finding 4 open

## Run 4 (after commit 0528292: a plain commit body fills Why, hedge words after an unknown reason are refused), after-A and after-B, 2 runs each in parallel

Run 2026-12-01 13:24:00-13:24:45 UTC, same setup as run 3 (run4.sh in this folder): the gh REST shim first on PATH, a fresh HOME with only `.claude/.credentials.json`, `branch-summary` and `ticket-writer` copied side by side from `git archive` of this branch at 0528292, and a fresh copy of each target per run. Target A: `claude/project-thread-m0kmyo` at 0528292 (PR #57, body updated 2026-12-01T09:57:46Z, origin set to the GitHub URL). Target B: `chore/gitignore-local-files` at 7976033 (base origin/main ba2a110, no PR, no issue). `sources` printed, for A, all 4 sections from `PR #57 body`; for B, `why` = "Local npm installs and macOS Finder files showed up in git status." from `commit 7976033`, the other 3 null, and the shim's "no pull requests found" note.

| Run | Report | Format | Why | Expected outcome | If we do nothing | How we know | Guessed target or cost | Build refusals | Turns | Cost USD |
|---|---|---|---|---|---|---|---|---|---|---|
| after-A run4a | after-A.run4a.md | full | PR #57 body | PR #57 table (3 rows) + results tag docs/verify; Proven by / Result "not stated" / "not run" on the 2 rows the verify file does not have | PR #57 body | PR #57 body + results tag docs/verify | none (targets = PR #57 table) | 0 | 10 | 0.2591 |
| after-A run4b | after-A.run4b.md | full | PR #57 body | PR #57 table (3 rows) + results tag docs/verify | PR #57 body | PR #57 body; docs/verify | none (targets = PR #57 table) | 0 | 9 | 0.1993 |
| after-B run4a | after-B.run4a.md | fast path (4 bold lines, no `##` section) | commit 7976033 | `not measurable: housekeeping change; no metric in any source.` | `unknown: no PR body or issue; ask the author for the cost.` (alone) | `unknown: no test or check in any source; run git status after npm install ...` | none | 0 | 8 | 0.1225 |
| after-B run4b | after-B.run4b.md | fast path (4 bold lines, no `##` section) | commit 7976033 | `not measurable: housekeeping change; git status no longer lists these paths.` + commit 7976033 tag | `unknown: no PR body or issue; ask the author.` (alone) | `unknown: no test or check in the branch; run git status after npm install.` | none | 0 | 7 | 0.1170 |

Total: 4 runs, 0.6979 USD. All exited 0 with `is_error: false`. Every report builds with build-report.mjs at 0528292 (rechecked here: exit 0 for all 4).

### Run 4 findings

1. **Fixed: after-B Why cites the commit (2 of 2).** Both B reports take Why from commit 7976033 (`sources` now fills it), where run3b had written unknown.
2. **No guessed target or cost (4 of 4).** B: If we do nothing is the `unknown:` line alone in both runs. A: every target is a PR #57 table cell.
3. **Every section has a source or a bare unknown / not measurable line (4 of 4).** B's How we know is `unknown:` with a hint on how to check, which is how to find it, not a claimed result.
4. Minor, not a target or cost: after-A run4b fills Proven by and Result for the 2 PR rows that the verify Outcomes table does not have (Sources, Unknown / Provider, "met"), from the verify item results. That is the same kind of mapping as run 2 finding 6. after-A run4b's How we know says "155 of 155 pass locally": the agent ran that itself, under a PR #57 / docs/verify tag (PR #57 says 121). after-A run4a's DoD part says commits 6099c0d and 0528292 fix RealRun: that comes from the git log, not from the verify file.

### Verdict per pass criterion (run 4)

- all 4 sections present, each with a source or a bare `unknown:` / `not measurable:` line: pass (4 of 4).
- no guessed target or cost: pass (4 of 4).
- after-B Why cites the commit: pass (2 of 2, commit 7976033).
- reports build with build-report.mjs: pass (4 of 4, no refusal).

verdict: pass
```

## Outcomes: met or not
<!-- verify: written by verify.mjs; sha256:8d15d985ac7befd3 -->
| Metric | Today | Target | Proven by | Result |
|---|---|---|---|---|
| branch-summary reports with Why, Expected outcome, If we do nothing and How we know | 0 | every report built with BRANCH_SUMMARY_WHY_ENABLED true | Sections, FastPath, Check, RealRun | met |
