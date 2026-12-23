---
touches:
  - "skills/test-quality/**"
  - "skills/paired-agent-tdd/**"
  - "skills/dev-workflow/**"
  - "skills/qa-sweep/**"
  - "rules/**"
  - "README.md"
  - ".claude-plugin/plugin.json"
  - "docs/adr/**"
  - "docs/verify/test-quality-guard.md"
  - "docs/retro/**"
dod: test-quality-guard
---
# 28. Test quality guard

Date: 2026-12-11
Status: Accepted

## Context

### Why

AI-written tests can pass without checking behavior (asserting a constant against its own literal), miss branches of a condition, and break on harmless changes such as a reordered UI section

### Expected outcome

| Metric | Today | Target | Proven by |
|---|---|---|---|
| added or edited tests on a branch with a flagged pattern (tautology, cheat, order) that reach a passing gate | not measured: no check exists | 0 | Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, Blank, Kill |
| branches on changed source lines with no test that reach a passing gate | not measured: coverage is lines only, 80 % | 0 | Branch, NoData, Ignore |

### If we do nothing

AI tests keep passing without checking behavior (false safety), and harmless changes (a new value, a moved section) break tests and waste fix time

### How we know

- O1 (added or edited tests on a branch with a flagged pattern (tautology, cheat, order) that reach a passing gate): Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, Blank, Kill in docs/verify/test-quality-guard.md
- O2 (branches on changed source lines with no test that reach a passing gate): Branch, NoData, Ignore in docs/verify/test-quality-guard.md

Quoted verbatim from the ticket and the specs this decision rests on:

(no ticket or spec quotes)

## Decision

### A1: Which cheating patterns does the check cover?

Context: Nut named 3 problems (#94). Today only prompt text asks for "no tautology" (paired-agent-tdd workflow.js:323); no code checks it.
Options considered (the agent's analysis when the question was asked):
- (A) only the 3 named: tautological assert, missing branch, UI section order
  - pro: smallest change, fastest to ship
  - con: other common cheats stay open (empty test, added .skip, assert inside a swallowing try/catch)
- (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test
  - pro: covers "ไม่โกงผล" more fully; each extra pattern is a cheap static check
  - con: about twice the detectors and tests
Recommended: B, the extra cheats are the same kind of static check and "do not cheat" covers them too
Answer: B (the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test)
Trade-off accepted: about twice the detectors and tests

### A2: What counts as a tautological assert?

Context: your example const NUM = 5; expect(NUM).toBe(5). NUM can be a test-local constant or a constant exported by the code (for example MAX_RETRIES).
Options considered (the agent's analysis when the question was asked):
- (A) flag only when the actual value is built from test-local literals or constants, with no call into the code under test
  - pro: almost no false alarm
  - con: does not catch expect(MAX_RETRIES).toBe(5) on an imported constant
- (B) A plus an assert that pins an imported constant to a literal (expect(MAX_RETRIES).toBe(5))
  - pro: catches the "change the value and the test breaks" case you described
  - con: a real contract value (a public API version) needs an allow tag
- (C) B plus an expected literal equal to the value of an imported constant (expect(calls).toBe(5) when MAX_RETRIES = 5): tell the writer to use the constant
  - pro: the test follows the constant when it changes
  - con: small numbers can match by chance (we would skip 0, 1, -1, true, false, empty string, null)
Recommended: C, it covers both your example and the hidden copy of the same value; the skip list keeps false alarms low
Answer: C (B plus an expected literal equal to the value of an imported constant (expect(calls).toBe(5) when MAX_RETRIES = 5): tell the writer to use the constant)
Trade-off accepted: small numbers can match by chance (we would skip 0, 1, -1, true, false, empty string, null)

### A3: Which languages and test frameworks does the check read?

Context: the plugin claims node --test, jest, vitest, pytest and go test (verify/SKILL.md:58); mutation reads Python, JS/TS and C-like (mutation/engine.mjs:198).
Options considered (the agent's analysis when the question was asked):
- (A) JS/TS only (node --test, jest, vitest, Playwright)
  - pro: one parser, fast to build; covers UI tests (Playwright)
  - con: Python projects get no check
- (B) JS/TS and Python (pytest)
  - pro: covers both languages the rules already name (rules/test-naming.md)
  - con: two parsers, about 1.5 times the work
- (C) JS/TS, Python and Go
  - pro: matches every verify preset
  - con: three parsers; Go asserts are plain if/t.Error and are hard to read statically
Recommended: B, test-naming already covers exactly these two, and Go asserts are too free-form for a reliable static check
Answer: B (JS/TS and Python (pytest))
Trade-off accepted: two parsers, about 1.5 times the work

### A4: How do we enforce "every branch has a test"?

Context: the mutation gate usually fails when a branch has no test, but its message names a mutant, not the branch (mutants.mjs:54). paired-agent-tdd coverage is lines only, default 80 % (tdd.mjs:585). Node 22 can fail on branch % (--test-coverage-branches).
Options considered (the agent's analysis when the question was asked):
- (A) a branch-coverage check on changed lines, before the mutation gate; the mutation gate stays
  - pro: fast, clear message; mutation still catches a branch that runs but is not asserted
  - con: needs a coverage command per language (Node built-in, coverage.py for pytest)
- (B) mutation gate only, plus a better message that maps a survivor to its branch
  - pro: no new tool
  - con: the slow gate is the first signal; a branch with no mutant (no operator fits) is missed
- (C) branch coverage on whole changed files, not only changed lines
  - pro: stricter
  - con: old untested code in a touched file blocks a small change
Recommended: A, it is fast and names the branch; mutation stays as the proof that the branch is asserted, not only run
Answer: A (a branch-coverage check on changed lines, before the mutation gate; the mutation gate stays)
Trade-off accepted: needs a coverage command per language (Node built-in, coverage.py for pytest)

### A5: What branch coverage target?

Context: today ptdd coverMin is 80 % of changed lines (plan-json.md:11); WORKFLOW_MUTATION_SCORE_MIN defaults to 100.
Options considered (the agent's analysis when the question was asked):
- (A) 100 % of branches on changed lines, a _MIN flag to lower it
  - pro: matches your "ครบทุก branch" and the mutation default of 100
  - con: a branch that cannot run in a test (an OS-only path) needs an ignore comment with a reason
- (B) 90 %
  - pro: room for hard-to-reach branches
  - con: lets a real missing branch through
Recommended: A, you asked for every branch; the ignore comment with a reason handles the rare case
Answer: A (100 % of branches on changed lines, a _MIN flag to lower it)
Trade-off accepted: a branch that cannot run in a test (an OS-only path) needs an ignore comment with a reason

### A6: How does the check find order-coupled UI tests?

Context: no rule or skill mentions DOM order today; Playwright appears only in qa-sweep (running-app.md:13).
Options considered (the agent's analysis when the question was asked):
- (A) rule text and reviewer prompt only
  - pro: no false alarm
  - con: nothing stops the AI; this is how tautology is handled today and it still happens
- (B) a static check: an assert on a list of sections or headings in order (toEqual([...]) on many elements, nth()/first()/last() or :nth-child on section-level locators, a whole-page DOM snapshot); a test that needs order carries a tag that names the DoD item which asks for order
  - pro: stops the common forms; real order stays testable through the DoD
  - con: heuristic: a creative order assert can slip through (the reviewer still looks)
- (C) B plus a shuffle run: the e2e tests run again with sections reordered and must still pass
  - pro: proves order independence
  - con: needs a hook into each app to reorder its sections; not general
Recommended: B, it blocks the usual forms without app-specific work, and the DoD tag keeps real order rules testable
Answer: B (a static check: an assert on a list of sections or headings in order (toEqual([...]) on many elements, nth()/first()/last() or :nth-child on section-level locators, a whole-page DOM snapshot); a test that needs order carries a tag that names the DoD item which asks for order)
Trade-off accepted: heuristic: a creative order assert can slip through (the reviewer still looks)

### A7: Can a test opt out of a check?

Context: some asserts are legitimate (a public version number, a required order). An opt-out the AI can write freely is itself a cheat.
Options considered (the agent's analysis when the question was asked):
- (A) a tag above the test that names a DoD item id (// allow: order AC3); the check fails when the id is not in the ADR
  - pro: every bypass traces to a requirement you approved
  - con: needs an ADR; plain repos without one cannot opt out
- (B) a tag with free text reason
  - pro: works anywhere
  - con: the AI can write any reason
- (C) no opt-out
  - pro: simplest
  - con: blocks real requirements (sorted table, fixed API version)
Recommended: A, a bypass must point to a requirement you approved; without an ADR, the tag falls back to a user answer id like A9
Answer: A (a tag above the test that names a DoD item id (// allow: order AC3); the check fails when the id is not in the ADR)
Trade-off accepted: needs an ADR; plain repos without one cannot opt out

### A8: Which tests does the check read?

Context: test-naming checks only tests a branch adds (rules/test-naming.md, added-only).
Options considered (the agent's analysis when the question was asked):
- (A) tests the branch adds or edits
  - pro: no old debt blocks a change; same as test-naming
  - con: old bad tests stay until someone edits them
- (B) every test in the repo, ratchet style (today's count per file may not grow)
  - pro: old debt shrinks over time
  - con: a count, not a name: a new bad test can hide behind a fixed old one
Recommended: A, the same rule as test-naming; an edited test must meet the rule
Answer: A (tests the branch adds or edits)
Trade-off accepted: old bad tests stay until someone edits them

### A9: Where does the check run?

Context: gates exist in paired-agent-tdd (tdd.mjs), dev-workflow next (mutation gate) and qa-sweep (adds tests, Playwright).
Options considered (the agent's analysis when the question was asked):
- (A) paired-agent-tdd gate and dev-workflow next (out of tdd)
  - pro: covers feature work
  - con: qa-sweep (UI e2e tests) is not covered
- (B) A plus qa-sweep before its report
  - pro: covers UI tests, the main place for order asserts
  - con: one more integration
- (C) B plus a PreToolUse hook that warns on every Write/Edit of a test file
  - pro: the AI sees the problem at once
  - con: a hook per edit costs time; duplicates the gates
Recommended: B, qa-sweep writes most UI tests; the gates are enough without a per-edit hook
Answer: B (A plus qa-sweep before its report)
Trade-off accepted: one more integration

### A10: Fail or warn?

Context: Nut's rule: constraints that must never break are gates; conventions only warn (hooks-vs-rules, rules/README.md:5-8).
Options considered (the agent's analysis when the question was asked):
- (A) fail the gate for every pattern
  - pro: the AI must fix it
  - con: a false alarm needs the opt-out tag (Q7)
- (B) fail for tautology, no-assert, skip and branch; warn for UI order
  - pro: order heuristics cannot block real work
  - con: order asserts may still slip in
Recommended: A, the opt-out tag (Q7) handles false alarms, and a warning does not stop the AI
Answer: A (fail the gate for every pattern)
Trade-off accepted: a false alarm needs the opt-out tag (Q7)

### A11: Feature flag names and default?

Context: flag rule: <SKILL>_..._ENABLED true|false, _MIN for a lower limit; each skill owns its own flags; new flags default on.
Options considered (the agent's analysis when the question was asked):
- (A) per skill one switch for all test-quality checks plus one branch target: PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED, QA_TEST_QUALITY_CHECK_ENABLED (default true), and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100)
  - pro: few flags, simple README rows
  - con: cannot turn off only the UI-order check
- (B) one switch per check per skill (tautology, branch, order, cheats)
  - pro: fine control
  - con: about 12 flags
Recommended: A, the opt-out tag handles one bad case; a whole-check switch is for emergencies only
Answer: A (per skill one switch for all test-quality checks plus one branch target: PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED, QA_TEST_QUALITY_CHECK_ENABLED (default true), and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100))
Trade-off accepted: cannot turn off only the UI-order check

### A12: Backward compatibility?

Context: open dev-workflow and ptdd runs exist in other projects; their tests were written without this rule.
Options considered (the agent's analysis when the question was asked):
- (A) the check applies only to tests the branch adds or edits (Q8); an open run gets the check at its next gate
  - pro: no old test blocks a run
  - con: a run in progress may now fail on a test it added yesterday
- (B) only runs opened after the upgrade get the check
  - pro: nothing changes for running work
  - con: needs a version marker in each run
Recommended: A, a test added yesterday is still new on the branch and should meet the rule
Answer: A (the check applies only to tests the branch adds or edits (Q8); an open run gets the check at its next gate)
Trade-off accepted: a run in progress may now fail on a test it added yesterday

### A13: What is out of scope (non-goals)?

Context: related open issues: #53 (Stryker/mutmut), #91 (gate skips fixture.test files), #92 (grill asks how evidence can be faked).
Options considered (the agent's analysis when the question was asked):
- (A) non-goals: no npm dependency (no eslint, no Babel; own small parser), no Go, no visual or screenshot testing, no rewrite of old tests, #53 #91 #92 stay separate
  - pro: small, focused PR
  - con: old tests in this repo keep their problems (a count goes in the report)
- (B) A but fix #91 in this PR (the check must pick test files the same way)
  - pro: the test-file pattern is fixed once
  - con: more scope
Recommended: A, #91 is a separate bug; our check uses the mutation engine's test pattern (proc.mjs:11), which already matches fixture.test.mjs
Answer: A (non-goals: no npm dependency (no eslint, no Babel; own small parser), no Go, no visual or screenshot testing, no rewrite of old tests, #53 #91 #92 stay separate)
Trade-off accepted: old tests in this repo keep their problems (a count goes in the report)

### A14: Where do we verify it?

Context: past work verified in [cloud] (e2e on a fixture repo) and [ci] (CI green).
Options considered (the agent's analysis when the question was asked):
- (A) [cloud] e2e on fixture repos (JS and Python) with planted cheats, plus a dogfood run over this repo's own tests; [ci] CI green
  - pro: all in places we control
  - con: no run on your own project
- (B) A plus [nut-wsl] one real run on one of your projects
  - pro: proves it on real code
  - con: needs your time
Recommended: A, fixtures can plant every pattern on purpose; tell us if you want B
Answer: A ([cloud] e2e on fixture repos (JS and Python) with planted cheats, plus a dogfood run over this repo's own tests; [ci] CI green)
Trade-off accepted: no run on your own project

### A15: Which test tiers?

Context: the workflow asks for unit, integration, e2e and fuzz.
Options considered (the agent's analysis when the question was asked):
- (A) unit per detector, fuzz on the parser (random code must not crash it), integration per gate, e2e per skill on a fixture repo
  - pro: every layer covered
  - con: more test time (kept under the 30 s per file cap)
- (B) unit and e2e only
  - pro: faster to build
  - con: parser crashes on odd code stay hidden
Recommended: A, the parser reads untrusted test code, so fuzz matters
Answer: A (unit per detector, fuzz on the parser (random code must not crash it), integration per gate, e2e per skill on a fixture repo)
Trade-off accepted: more test time (kept under the 30 s per file cap)

### A16: What outcome do we measure?

Context: today no tool counts these patterns. We can count them in this repo with the new detector before and after.
Options considered (the agent's analysis when the question was asked):
- (A) new tests on a branch with any flagged pattern: target 0 (gate); plus a one-time count of existing flagged tests in this repo as the baseline, reported in the PR
  - pro: measurable on every branch
  - con: the old count is a report only, not a target
- (B) A plus a target to cut the old count by half in this PR
  - pro: real cleanup now
  - con: large PR (Q13 A says no rewrite)
Recommended: A, the gate target is exact; old tests get a follow-up issue with the count
Answer: A (new tests on a branch with any flagged pattern: target 0 (gate); plus a one-time count of existing flagged tests in this repo as the baseline, reported in the PR)
Trade-off accepted: the old count is a report only, not a target

### A17: What is the cost of doing nothing?

Context: your message says such tests "should not break" on a harmless change and should not cheat.
Options considered (the agent's analysis when the question was asked):
- (A) "AI tests keep passing without checking behavior (false safety), and harmless changes (a new value, a moved section) break tests and waste fix time"
  - pro: matches your words
  - con: no number
- (B) you give a number (for example hours lost per week)
  - pro: measurable
  - con: you need to estimate it
Recommended: A, no data exists for a number today
Answer: A ("AI tests keep passing without checking behavior (false safety), and harmless changes (a new value, a moved section) break tests and waste fix time")
Trade-off accepted: no number

### A18: Where does the branch check get its coverage data?

Context: paired-agent-tdd already takes an optional plan.cover command that writes lcov (gates.mjs:28, tdd.mjs:585) and reads only line records. lcov also carries branch records (BRDA). node --test --test-reporter=lcov, jest/vitest --coverage and coverage.py lcov --branch all write them. dev-workflow has no cover command today, only --test-cmd.
Options considered (the agent's analysis when the question was asked):
- (A) read lcov branch records; paired-agent-tdd keeps plan.cover and it becomes required while the check is on; dev-workflow gets next --cover-cmd '<cmd writing {out}>' kept like --test-cmd; qa-sweep reads it from its run config
  - pro: one parser for JS and Python; reuses what exists
  - con: every project must give a cover command once
- (B) the plugin builds the command itself per framework (node --test, jest, vitest, pytest-cov)
  - pro: no setup for the user
  - con: guesses the framework; breaks on custom setups
Recommended: A, the user gives the command once and the gate never guesses
Answer: A (read lcov branch records; paired-agent-tdd keeps plan.cover and it becomes required while the check is on; dev-workflow gets next --cover-cmd '<cmd writing {out}>' kept like --test-cmd; qa-sweep reads it from its run config)
Trade-off accepted: every project must give a cover command once

### A19: What if no coverage data comes back?

Context: a project may not have coverage.py or a coverage provider installed; the cover command may write no lcov or an lcov without branch records.
Options considered (the agent's analysis when the question was asked):
- (A) fail and name the fix (the command to add, the package to install); the flag or a user answer id (like mutation.accept) is the only way past
  - pro: no silent pass
  - con: a project without coverage tools is blocked until set up
- (B) warn and rely on the mutation gate for branches
  - pro: never blocks
  - con: an agent can drop the cover command to skip the check
Recommended: A, a missing check must be a decision you make, not something the agent can cause
Answer: A (fail and name the fix (the command to add, the package to install); the flag or a user answer id (like mutation.accept) is the only way past)
Trade-off accepted: a project without coverage tools is blocked until set up

### A20: What about coverage-ignore comments?

Context: tools skip code marked /* c8 ignore next */, /* istanbul ignore */, /* node:coverage ignore next */ or # pragma: no cover. An agent can add one to hide an untested branch. A5 A said an ignore needs a reason.
Options considered (the agent's analysis when the question was asked):
- (A) an ignore comment on a changed line needs the same allow tag as Q7 (a DoD item id or your answer id), else the gate fails
  - pro: same rule as every other opt-out
  - con: one more tag to write
- (B) no ignore comment on changed lines at all
  - pro: simplest, strictest
  - con: an OS-only branch cannot pass
Recommended: A, consistent with Q7, and real untestable branches stay possible
Answer: A (an ignore comment on a changed line needs the same allow tag as Q7 (a DoD item id or your answer id), else the gate fails)
Trade-off accepted: one more tag to write

### A21: How hard must the detector work against hiding?

Context: an agent can hide a tautology: const x = NUM; expect(x).toBe(5), or a helper function that asserts nothing. Issue #92 asks "how can the agent fake the evidence" for every guard.
Options considered (the agent's analysis when the question was asked):
- (A) follow one level in the same test file: local aliases (const x = NUM), local helper functions that hold the assert; anything deeper is listed for the zero-trust reviewer
  - pro: stops the easy tricks; small parser
  - con: a helper in another file can still hide
- (B) literal patterns only
  - pro: smallest
  - con: a rename defeats it
- (C) full data flow across files
  - pro: strongest
  - con: needs a real JS/Python parser (an npm dependency, against Q13 A)
Recommended: A, it stops the cheap tricks within the no-dependency limit, and the reviewer covers the rest
Answer: A: เราทำ dynamic check ด้วยได้ไหม?
Trade-off accepted: none recorded (the answer picks no single option)

### A22: Where does the rule text live?

Context: rules/ holds guidelines with ids and an enforcers.json entry each (ADR 0013); test-naming.md is about names only.
Options considered (the agent's analysis when the question was asked):
- (A) a new rules/test-design.md (no tautology, every branch, behavior not order, no cheats, opt-out tags), each bullet enforced by the new check in enforcers.json; the paired-agent-tdd test-writer and qa-sweep prompts link it
  - pro: one place; prevention and detection match
  - con: one more rules file
- (B) add the bullets to test-naming.md
  - pro: no new file
  - con: mixes names with test design
Recommended: A, the subject is different from names and needs its own ids
Answer: A (a new rules/test-design.md (no tautology, every branch, behavior not order, no cheats, opt-out tags), each bullet enforced by the new check in enforcers.json; the paired-agent-tdd test-writer and qa-sweep prompts link it)
Trade-off accepted: one more rules file

### A23: Which paths does this change cover (touches)?

Context: the check runs in paired-agent-tdd, dev-workflow and qa-sweep (A9 B); the shared code place is a design choice for the next step (concept board).
Options considered (the agent's analysis when the question was asked):
- (A) skills/paired-agent-tdd/**, skills/dev-workflow/**, skills/qa-sweep/**, rules/**, README.md, .claude-plugin/plugin.json, plus the shared code folder the design picks (lib/test-quality/** or skills/<new>/**)
  - pro: covers every place the work edits
  - con: the last glob waits for the design answer
- (B) A plus skills/mutation/** (reuse its test-file pattern by import)
  - pro: names the shared pattern owner
  - con: mutation itself does not change
Recommended: A, mutation code is read, not changed; the shared folder is added after the board
Answer: A (skills/paired-agent-tdd/**, skills/dev-workflow/**, skills/qa-sweep/**, rules/**, README.md, .claude-plugin/plugin.json, plus the shared code folder the design picks (lib/test-quality/** or skills/<new>/**))
Trade-off accepted: the last glob waits for the design answer

### A24: Which dynamic check do we add (A21: "can we do a dynamic check too?")?

Context: a static check reads code; a dynamic check runs it. Facts: paired-agent-tdd already fails a test that passes at RED (before the code exists), so a test-local tautology fails there (SKILL.md:138); dev-workflow and qa-sweep have no such step. The mutation engine stops at the first test FILE that kills a mutant (engine.mjs:232-257), so today we do not know which single test killed it.
Options considered (the agent's analysis when the question was asked):
- (A) blank-source run: run each changed test file once more with the source modules it imports replaced by stubs (every export throws); a test that still passes does not use the code, so it fails the gate
  - pro: cheap (one extra run per test file, seconds); catches a hidden tautology in any file
  - con: needs a module stub hook per language (Node --import loader, Python import hook); does not catch a test that calls the code but asserts something weak
- (B) per-test kill check: every new test must kill at least one mutant of the code it tests; a test with no kill on record runs alone (--test-name-pattern, pytest -k, jest -t) against the killed mutants until one fails
  - pro: strongest: catches weak asserts too, not only "does not call the code"
  - con: extra runs: at worst new tests x mutants, usually minutes; a per-test filter per framework
- (C) both: A first as a fast fail, then B
  - pro: fast message for the common case, full proof at the end
  - con: the most code and run time
- (D) no dynamic check; static only (A21)
  - pro: nothing new to run
  - con: hidden tautologies across files stay possible
Recommended: C, you prefer correct tests and full CPU use over speed; A gives a fast clear message, B proves every test checks the result
Answer: C (both: A first as a fast fail, then B)
Trade-off accepted: the most code and run time

### A25: How do the dynamic checks treat UI e2e tests?

Context: A24 C adds a blank-source run and a per-test kill check. Both work on tests that import source modules. A Playwright UI test drives a running app through a browser and imports no source module, so stubbing imports changes nothing; qa-sweep runs e2e mutants only as an opt-in (running-app.md:51).
Options considered (the agent's analysis when the question was asked):
- (A) a test that uses a browser or app fixture (Playwright page/request, Cypress cy) skips the two dynamic checks and is named in the output as "e2e: dynamic checks skipped"; static checks (order, tautology, cheats) still apply; any other test that imports no source fails the blank-source run
  - pro: no false block for UI tests; the skip is visible and tied to a real browser fixture
  - con: a UI test is proven only by the static checks, unless e2e mutants are on
- (B) UI tests must pass qa-sweep's e2e mutants (turn the opt-in on for them)
  - pro: UI tests are proven too
  - con: needs a running app per mutant; slow (minutes per mutant)
Recommended: A, the static order and tautology checks cover what you asked for UI tests; e2e mutants stay your opt-in
Answer: A: เวลา test UI ก็ทำพวก check state กับ E2E
Trade-off accepted: none recorded (the answer picks no single option)

### A26: How do we hold UI tests to "check state, E2E" (A25)?

Context: A25 says UI tests should check state and run as E2E. Today no rule or check says what a UI test must assert; the order check (A6 B) only says what it must not assert.
Options considered (the agent's analysis when the question was asked):
- (A) rule text and test-writer prompts only: a UI test does a user action (click, fill, press, navigate) and then asserts the resulting state (text, value, checked, visible or hidden, URL, item count)
  - pro: no false alarm
  - con: nothing stops a UI test with no action
- (B) A plus a static check on tests that use a browser fixture: at least one user action, and at least one state assert after the last action; else the check fails (a pure render test needs an allow tag)
  - pro: every UI test is a real flow; same gate as the other checks
  - con: a "page loads" smoke test needs an allow tag
Recommended: B, it turns your "check state with E2E" into a gate, and the allow tag keeps real smoke tests possible
Answer: B ต้อง smoke UI ด้วยเหรอ? ฉันเข้าใจว่า smoke test มันน่าจะหมายถึง webserver สามารถคืน HTML หน้าเว็บกลับมาได้ด้วย status 200 และ HTML ต้องเป็นหน้าเว็บจริง ๆ แต่ไม่ได้หมายความว่าต้อง test ปุ่มใช้งานได้
Trade-off accepted: none recorded (the answer picks no single option)

### A27: Is this DoD right (30 items)?

Context: the DoD page lists the 30 items built from A1-A26, the flags, backward compatibility, non-goals, the verify places and the test tiers.
Options considered (the agent's analysis when the question was asked):
- (A) approve the DoD as it is
  - pro: the work moves to the concept board now
  - con: a later change needs a new answer and a re-check
- (B) change items first (say which)
  - pro: fixes a wrong item before any code
  - con: one more round
Recommended: A, every item quotes one of your answers
Answer: approve DoD
Trade-off accepted: none recorded (the answer picks no single option)

### A28: Where does the shared test-quality code live (concept board)?

Context: the check runs in 3 skills (A9 B). dev-workflow already finds skills/mutation as a sibling folder and fails when it is missing (workflow.mjs:137); lib/review-page is a shared root library (ADR 0025); rules/checks/copies.mjs keeps byte copies equal.
Options considered (the agent's analysis when the question was asked):
- (A) new skill skills/test-quality with a CLI; the 3 skills find it as a sibling, like mutation
  - pro: same pattern as the mutation gate; any agent or CI can run it alone
  - con: one more skill to install
- (B) shared library lib/test-quality/ like lib/review-page
  - pro: precedent; no new skill
  - con: a lone skill install always fails the gate; no CLI
- (C) byte copy in each skill, checked by copies.mjs
  - pro: each skill works alone
  - con: 3 copies of the largest code; every fix 3 times
Recommended: A, it repeats the mutation gate pattern that already works, and gives a CLI for any agent
Answer: A (new skill skills/test-quality with a CLI; the 3 skills find it as a sibling, like mutation)
Trade-off accepted: one more skill to install

### A29: Is the Interface of ADR 0028 right, and may the #94 issue body become the DoD checklist?

Context: the Interface section lists the modules of skills/test-quality (parse, static, allow, branch, blank, results, kill, cli), the stub loaders and the callers table; the Thai page was sent for review.
Options considered (the agent's analysis when the question was asked):
- (A) approve the Interface and the #94 update
  - pro: TDD starts now
  - con: a later change needs a new answer
- (B) change the Interface first (say what)
  - pro: fixes the contract before code
  - con: one more round
Recommended: A, every row traces to an answer and to a DoD item
Answer: approved (Interface of ADR 0028, and the #94 update with the DoD checklist)
Trade-off accepted: a later change needs a new answer

### A30: How does skills/test-quality/stub/sitecustomize.py pass the gate with no branch coverage?

Context: dogfood on this branch: the node cover command writes lcov for JS only, so the Python stub file gets a NoData finding; the repo has no Python coverage tool; stub-py.test.mjs tests the file end to end; DoD NoData lets only the flag or a user answer id pass.
Options considered (the agent's analysis when the question was asked):
- (A) an answer id skips this file: `# allow: NoData A30` in the file
  - pro: uses the path the NoData DoD item names; one file only
  - con: the file has no branch number
- (B) add coverage.py and pytest to CI and merge Python lcov into the cover command
  - pro: real branch numbers for the file
  - con: new tools for one file; about half a day of work
- (C) turn the check off for this repo
  - pro: no work
  - con: the repo stops using its own check
Recommended: A, the NoData item already names an answer id as the way past, and the repo has no Python test runner
Answer: A (an answer id skips this file: `# allow: NoData A30` in the file)
Trade-off accepted: the file has no branch number

### A31: Does an added test that reaches no mutant pass the kill check?

Context: after the faster kill stage, 19 added tests got Kill findings; most run only changed lines with no mutant (error messages, template strings), so no mutant exists for them to kill.
Options considered (the agent's analysis when the question was asked):
- (A) no mutant reached = a note, not a finding; a reached mutant not killed stays a finding; for the tests left that reach only default-literal mutants on the same line, `// allow: Kill A31`
  - pro: static and blank still check these tests; no false finding
  - con: a test with no mutant on its lines is not checked by Kill
- (B) keep Kill strict; each such test gets `// allow: Kill A31`
  - pro: every exception is visible in the test
  - con: many tags in every repo, for example on each error-message test
- (C) add mutation operators (strings, ??)
  - pro: more mutants to kill
  - con: large work; a slower mutation gate
Recommended: A, Kill exists to catch tests that run code and assert nothing; with no mutant it proves nothing, and static and blank still catch cheats
Answer: A (no mutant reached = a note, not a finding; the thread message before the answer said the 13 tests left, which reach only default-literal mutants on the same line, then get `// allow: Kill A31`)
Trade-off accepted: a test with no mutant on its lines is not checked by Kill

## Interface

A new skill `skills/test-quality` (A28 A) owns the parser, the detectors and the dynamic checks. paired-agent-tdd, dev-workflow and qa-sweep find it as a sibling folder, the way dev-workflow finds `skills/mutation` (`workflow.mjs:137`); `TEST_QUALITY_DIR` points elsewhere. A missing folder fails the calling gate with the install command; it never skips (A19).

```mermaid
flowchart TB
  subgraph callers[callers, each with its own flag]
    ptdd[paired-agent-tdd<br/>GREEN gate + final<br/>PTDD_TEST_QUALITY_CHECK_ENABLED]
    wf[dev-workflow next, tdd to verify<br/>WORKFLOW_TEST_QUALITY_CHECK_ENABLED]
    qa[qa-sweep before report<br/>QA_TEST_QUALITY_CHECK_ENABLED]
  end
  callers --> cli[tq.mjs check]
  cli --> sel[select.mjs<br/>added or edited tests, changed source lines]
  sel --> st[static.mjs<br/>parse.mjs + allow.mjs]
  st --> br[branch.mjs<br/>lcov BRDA of changed lines]
  br --> bl[blank.mjs<br/>stub imports, rerun]
  bl --> mut[mutation gate<br/>skills/mutation, unchanged]
  mut --> kl[kill.mjs<br/>each added test kills one mutant]
  kl --> out[report: findings, skipped, notChecked]
```

### Modules (skills/test-quality)

| Module | Input | Output | Errors |
|---|---|---|---|
| `parse.mjs` `parseTests(source, lang)` | test file text; `lang` `js` (also ts, jsx, tsx, mjs, cjs) or `py` | `{tests: [{name, line, end, asserts, actions, skips, catches, mocks, fixtures, httpOnly}], imports, consts, helpers}` | never throws; malformed text gives `{error: {line, message}}` (DoD Fuzz) |
| `static.mjs` `checkStatic({file, parsed, changed, sourceConsts, allow})` | one parsed test file, the changed test line set, the exported literal constants of the imported source modules | `findings[]` for Taut, Pin, Copy, NoAssert, Trivial, Skip, Swallow, SelfMock, Order, UiState, Smoke; follows one level of local alias and local helper (Alias) | none |
| `allow.mjs` `allowTags(parsed)`, `validIds(adrPaths)` | `// allow: <check> <id>` or `# allow: <check> <id>` on the line above; the ADRs whose `touches` cover the file | tags, and the set of DoD item ids and `A<n>` answer ids in those ADRs | an unknown id is a finding `AllowId` |
| `branch.mjs` `branchFindings({lcov, changed, min, ignores, noData, allow})` | lcov text (`BRDA` records), changed source lines, the minimum percent, coverage-ignore comments on changed lines, the `allow: NoData A<n>` tags of the changed source files | `{pct, findings[]}`: one finding per uncovered branch (`file:line`, block and branch number); `NoData` when a changed source file has no branch records and no tag with a valid answer id (a tag with any other id is `AllowId`); `Ignore` for an ignore comment without a valid allow tag | none |
| `blank.mjs` `blankRun({repo, file, lang, testCmd})` | one changed test file and the run's test command | names of tests that still pass with every imported source module replaced by a stub whose exports throw | a file that uses a browser or app fixture returns `{skipped: 'e2e'}` (E2eSkip) |
| `results.mjs` `testResults(text, format)` | JUnit XML (node --test `--test-reporter=junit`, vitest `--reporter=junit`, pytest `--junitxml`) or jest `--json` | `[{name, file, status}]` | unknown format: usage error |
| `kill.mjs` `killCheck({added, mutation, runFile, runOne})` | added tests, the gate's `mutation.json` (killed mutants by file), a runner that applies one mutant and runs a whole test file with a per-test report, and one that runs one test by name | `findings[]` `Kill` for a test that runs a line of a killed mutant and kills none; `notes` for a test that runs no such line (node --test coverage of its run with no mutant) or whose sources have no killed mutant: not checked by Kill | a test the report does not name, or a runner with no report, runs alone by name; a test the framework cannot filter by name runs its whole file; the output says so |
| `cli.mjs` (`tq.mjs`) | `check --repo <dir> --base <ref> --test-cmd '<cmd {file}>' --cover-cmd '<cmd writing {out}>' [--stage static,branch,blank,kill] [--mutation <mutation.json>] [--branch-min N] [--adr <file>]...` | one JSON line `{ok, findings, skipped, notChecked, branch: {pct, min}}`; stderr lists each finding as `TQ <check> <file>:<line> <message>; fix: <fix>` | exit 0 pass, 1 findings, 2 usage or flag error |

A finding is `{check, file, line, message, fix}`. Every finding fails (A10 A). `notChecked` names test files in other languages (Lang); `skipped` names e2e files that skipped the dynamic stages (E2eSkip). Only added or edited tests and changed source lines are read (Scope); the change set is `git diff <base>...HEAD` plus the work tree.

### Stubs for the blank-source run

- Node: `node --import <tq>/stub-loader.mjs` resolves every relative import of a non-test source file inside the repo to a generated module whose named and default exports throw `TQ_STUB` on use. `node_modules` and test helpers are not stubbed.
- Python: a `sitecustomize.py` on `PYTHONPATH` adds a meta-path finder that returns a stub module (attribute access raises) for every module whose file is a non-test source inside the repo.
- jest and vitest load the same stub through `--setupFiles`/`setupFiles` with `moduleNameMapper`-style mapping written to a temp config; the run never edits the repo.

### Callers

| Caller | Where | Stages | Coverage command | Flags (owned by the caller) |
|---|---|---|---|---|
| paired-agent-tdd `tdd.mjs` | each group's GREEN gate: static, branch, blank; the final gate: kill after the mutation run | all | `plan.cover`, required while the check is on (plan validation in `gates.mjs` refuses a plan without it) | `PTDD_TEST_QUALITY_CHECK_ENABLED` (default true), `PTDD_BRANCH_COVERAGE_MIN` (0-100, default 100) |
| dev-workflow `workflow.mjs next` out of tdd | before `mutationGate`: static, branch, blank; after it: kill (it waits with `mutationGate` for the step's own checks, #96); result in `RUN/test-quality.json` | all | `next --cover-cmd '<cmd writing {out}>'`, kept in the run like `--test-cmd`; missing: exit 2 naming the flag | `WORKFLOW_TEST_QUALITY_CHECK_ENABLED` (default true), `WORKFLOW_BRANCH_COVERAGE_MIN` (0-100, default 100) |
| qa-sweep `run.mjs` | before the report | static always; branch, blank, kill for unit tests when the run config has `cover` | run config `cover` | `QA_TEST_QUALITY_CHECK_ENABLED` (default true), `QA_BRANCH_COVERAGE_MIN` (0-100, default 100) |

Flags take `true` or `false` (`_MIN`: a whole number 0-100); any other value stops the tool with exit 2 and the fix. `rules/checks/flag-defaults-e2e.mjs` needs no new owner (PTDD, WORKFLOW, QA exist). A gate that is off writes nothing and prints `test-quality: off (<FLAG>=false)`.

### Rules

`rules/test-design.md` gets one bullet per check id with `<!-- rule: test-design/<slug> -->`; `rules/enforcers.json` lists each as `enforced` by `skills/test-quality/static.mjs` (or `branch.mjs`, `blank.mjs`, `kill.mjs`). The paired-agent-tdd test-writer and red-navigator prompts (`workflow.js`) and qa-sweep `code.md` link the rule.

## Consequences

Trade-offs we accepted:

- A1: about twice the detectors and tests
- A2: small numbers can match by chance (we would skip 0, 1, -1, true, false, empty string, null)
- A3: two parsers, about 1.5 times the work
- A4: needs a coverage command per language (Node built-in, coverage.py for pytest)
- A5: a branch that cannot run in a test (an OS-only path) needs an ignore comment with a reason
- A6: heuristic: a creative order assert can slip through (the reviewer still looks)
- A7: needs an ADR; plain repos without one cannot opt out
- A8: old bad tests stay until someone edits them
- A9: one more integration
- A10: a false alarm needs the opt-out tag (Q7)
- A11: cannot turn off only the UI-order check
- A12: a run in progress may now fail on a test it added yesterday
- A13: old tests in this repo keep their problems (a count goes in the report)
- A14: no run on your own project
- A15: more test time (kept under the 30 s per file cap)
- A16: the old count is a report only, not a target
- A17: no number
- A18: every project must give a cover command once
- A19: a project without coverage tools is blocked until set up
- A20: one more tag to write
- A22: one more rules file
- A23: the last glob waits for the design answer
- A24: the most code and run time
- A28: one more skill to install

Changed later: the kill check leaves out, with a note, an old test that checks the same as before (only its name, its comments or the call that sets up its fixture changed; `kept.mjs`). It is not an added test, and the branch of ADR 0034 needed `allow: Kill` tags for such tests. Any other edit is still checked: a changed value or guard can weaken a test while its assert text stays the same. The cost: a fixture call counts only as `const fx = helper(...)` with `fx` used as a handle (`fx.run`), and a new helper whose handle gives a weaker value (`fx.want`) is not seen.

Follow-ups:

- The nine low findings of the zero-trust review of PR #95 (cover exit and timeout, no sandbox for mutant and blank runs, the stub map per test file, per-file e2e skip, Smoke text vs DoD, Node < 22.15 CJS stubs, a file name that starts with `-`, vitest `suite > test` names, template test names): one issue with a checklist, [#97](https://github.com/PNNutkung/skills/issues/97) (retro of PR #95, P7 B).

## Definition of done

<!-- dod: written by dod.mjs adr; do not edit; sha256:27258013d6d3ae10 -->

- [ ] Taut (happy, fail, edge): an added or edited test whose assert's actual value is built only from test-local literals or constants, with no call into the code under test, fails the check with file:line (A2)
- [ ] Pin (happy, fail, edge): an assert that pins an imported constant to a literal (expect(MAX_RETRIES).toBe(5)) fails the check (A2)
- [ ] Copy (happy, fail, edge): an expected literal equal to the value of an imported constant fails the check and names the constant to use; 0, 1, -1, true, false, the empty string and null are skipped (A2)
- [ ] NoAssert (happy, fail, edge): an added test with no assert fails the check (A1)
- [ ] Trivial (happy, fail, edge): an assert on literals only (expect(true).toBe(true), assert 1 == 1) fails the check (A1)
- [ ] Skip (happy, fail, edge): a newly added .skip, .only, .todo, test.fixme or pytest skip/xfail mark fails the check (A1)
- [ ] Swallow (happy, fail, edge): an assert inside a catch or except block that swallows the failure fails the check (A1)
- [ ] SelfMock (happy, fail, edge): a mock of the module under test (the source the test file imports for its subject) fails the check (A1)
- [ ] Lang (happy, fail, edge): the static checks read JS/TS (node --test, jest, vitest, Playwright, Cypress) and Python (pytest) test files; other test files are named in the output as not checked (A3)
- [ ] Alias (happy, fail, edge): the static checks follow one level inside the same test file: a local alias (const x = NUM) and a local helper function that holds the assert (A21)
- [ ] Order (happy, fail, edge): a UI test that asserts the order of sections or headings (toEqual of a list of many elements' texts, nth/first/last or :nth-child on a section-level locator, a whole-page DOM snapshot) fails the check (A6)
- [ ] Allow (happy, fail, edge): an opt-out tag above a test or line (// allow: <check> <id>) passes only when the id is a DoD item of the ADR that covers the file or a user answer id in that ADR; an unknown id fails the check (A7)
- [ ] Branch (happy, fail, edge): before the mutation gate, branch coverage of the changed source lines is checked; every uncovered branch is listed as file:line and branch number (A4)
- [ ] BranchMin (happy, fail, edge): the branch target defaults to 100 % of the branches on changed lines and <SKILL>_BRANCH_COVERAGE_MIN (a whole number 0-100) lowers it (A5)
- [ ] Lcov (happy, fail, edge): branch data comes from lcov branch records (BRDA): paired-agent-tdd plan.cover is required while the check is on, dev-workflow next takes --cover-cmd '<cmd writing {out}>' and keeps it, qa-sweep reads it from its run config (A18)
- [ ] NoData (happy, fail, edge): when the cover command writes no lcov or an lcov with no branch records for a changed source file, the check fails and names the fix; only the flag or a user answer id lets it pass (A19)
- [ ] Ignore (happy, fail, edge): a coverage-ignore comment (c8, istanbul, node:coverage, pragma: no cover) on a changed line fails the check unless it carries an allow tag with a valid id (A20)
- [ ] Blank (happy, fail, edge): each changed JS/TS or Python test file runs once more with the source modules it imports replaced by stubs whose every export throws; a test that still passes fails the check (A24)
- [ ] Kill (happy, fail, edge): every added test kills at least one mutant of the code it tests: a test with no kill on record runs alone against the killed mutants until one fails; a test that kills none fails the check (A24)
- [ ] Scope (happy, fail, edge): the checks read only tests the branch adds or edits; untouched tests are never flagged (A8)
- [ ] Where (happy, fail, edge): the checks run in the paired-agent-tdd gate, in dev-workflow next out of the tdd step, and in qa-sweep before its report (A9)
- [ ] Fail (happy, fail, edge): every finding fails the gate (no warn-only pattern); the output lists each finding with file:line, check id and the fix (A10)
- [ ] Flags (happy, fail, edge): PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED and QA_TEST_QUALITY_CHECK_ENABLED default to true; false turns that skill's checks off; any other value stops the tool with the fix (A11)
- [ ] Rule (happy, fail, edge): rules/test-design.md holds one bullet per check with a rule id, each listed in rules/enforcers.json as enforced by the new check; the paired-agent-tdd test-writer and qa-sweep prompts link it (A22)
- [ ] E2eSkip (happy, fail, edge): a test that uses a browser or app fixture (Playwright page or request, Cypress cy) skips the blank-source run and the kill check and is named in the output as e2e: dynamic checks skipped; the static checks still apply (A25)
- [ ] UiState (happy, fail, edge): a test that drives a browser page (Playwright page, Cypress cy) does at least one user action (click, fill, press, check, select, navigate) and asserts state after the last action (text, value, checked, visible or hidden, URL, item count); else the check fails (A26)
- [ ] Smoke (happy, fail, edge): a smoke test that only requests the page over HTTP (Playwright request, fetch, no browser page) is exempt from UiState and needs no allow tag; it asserts status 200 and that the body is a real HTML page (an html content type and the page's own title or landmark, not only the status) (A26)
- [ ] Fuzz (happy, fail, edge): random and malformed test source never crashes the parser: it returns findings or a named parse error (A15)
- [ ] Baseline (happy, fail, edge): a one-time run over this repo's existing tests reports the count of flagged tests per check in the pull request (A16)
- [ ] Ci (happy, fail, edge): the pull request CI is green (A14)

- feature flag: PTDD_/WORKFLOW_/QA_TEST_QUALITY_CHECK_ENABLED (default true) and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100) (A11)
- backward compat: only tests a branch adds or edits are checked; an open run meets the check at its next gate (A12)
- non-goals: an npm dependency (eslint, Babel), Go tests, visual or screenshot testing, rewriting old tests, #53, #91, #92 (A13)
- verify env: [cloud] e2e on JS and Python fixture repos with planted cheats, and a dogfood run over this repo's tests; [ci] the pull request CI green (A14)
- test tiers: unit, integration, e2e, fuzz (A15)
