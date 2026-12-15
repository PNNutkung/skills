# Definition of Done: test-quality-guard

Ticket: github PNNutkung/skills#94

| ID | Behavior | Kinds | Source |
|---|---|---|---|
| Taut | an added or edited test whose assert's actual value is built only from test-local literals or constants, with no call into the code under test, fails the check with file:line | happy, fail, edge | user A2: "C" to "Q2 What counts as a tautological assert? (C) B plus an expected literal equal to the value of an imported constant (expect(calls).toBe(5) when MAX_RETRIES = 5): tell the writer to use the constant" |
| Pin | an assert that pins an imported constant to a literal (expect(MAX_RETRIES).toBe(5)) fails the check | happy, fail, edge | user A2: "C" to "Q2 What counts as a tautological assert? (C) B plus an expected literal equal to the value of an imported constant (expect(calls).toBe(5) when MAX_RETRIES = 5): tell the writer to use the constant" |
| Copy | an expected literal equal to the value of an imported constant fails the check and names the constant to use; 0, 1, -1, true, false, the empty string and null are skipped | happy, fail, edge | user A2: "C" to "Q2 What counts as a tautological assert? (C) B plus an expected literal equal to the value of an imported constant (expect(calls).toBe(5) when MAX_RETRIES = 5): tell the writer to use the constant" |
| NoAssert | an added test with no assert fails the check | happy, fail, edge | user A1: "B" to "Q1 Which cheating patterns does the check cover? (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test" |
| Trivial | an assert on literals only (expect(true).toBe(true), assert 1 == 1) fails the check | happy, fail, edge | user A1: "B" to "Q1 Which cheating patterns does the check cover? (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test" |
| Skip | a newly added .skip, .only, .todo, test.fixme or pytest skip/xfail mark fails the check | happy, fail, edge | user A1: "B" to "Q1 Which cheating patterns does the check cover? (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test" |
| Swallow | an assert inside a catch or except block that swallows the failure fails the check | happy, fail, edge | user A1: "B" to "Q1 Which cheating patterns does the check cover? (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test" |
| SelfMock | a mock of the module under test (the source the test file imports for its subject) fails the check | happy, fail, edge | user A1: "B" to "Q1 Which cheating patterns does the check cover? (B) the 3 named plus common cheats: a test with no assert, an assert on a literal only (expect(true).toBe(true)), a newly added .skip/.only/todo, an assert inside a catch that swallows the failure, a mock of the unit under test" |
| Lang | the static checks read JS/TS (node --test, jest, vitest, Playwright, Cypress) and Python (pytest) test files; other test files are named in the output as not checked | happy, fail, edge | user A3: "B" to "Q3 Which languages and test frameworks does the check read? (B) JS/TS and Python (pytest)" |
| Alias | the static checks follow one level inside the same test file: a local alias (const x = NUM) and a local helper function that holds the assert | happy, fail, edge | user A21: "A: เราทำ dynamic check ด้วยได้ไหม?" to "Q21 How hard must the detector work against hiding? (A) follow one level in the same test file: local aliases (const x = NUM), local helper functions that hold the assert; anything deeper is listed for the zero-trust reviewer" |
| Order | a UI test that asserts the order of sections or headings (toEqual of a list of many elements' texts, nth/first/last or :nth-child on a section-level locator, a whole-page DOM snapshot) fails the check | happy, fail, edge | user A6: "B" to "Q6 How does the check find order-coupled UI tests? (B) a static check: an assert on a list of sections or headings in order (toEqual([...]) on many elements, nth()/first()/last() or :nth-child on section-level locators, a whole-page DOM snapshot); a test that needs order carries a tag that names the DoD item which asks for order" |
| Allow | an opt-out tag above a test or line (// allow: <check> <id>) passes only when the id is a DoD item of the ADR that covers the file or a user answer id in that ADR; an unknown id fails the check | happy, fail, edge | user A7: "A" to "Q7 Can a test opt out of a check? (A) a tag above the test that names a DoD item id (// allow: order AC3); the check fails when the id is not in the ADR" |
| Branch | before the mutation gate, branch coverage of the changed source lines is checked; every uncovered branch is listed as file:line and branch number | happy, fail, edge | user A4: "A" to "Q4 How do we enforce "every branch has a test"? (A) a branch-coverage check on changed lines, before the mutation gate; the mutation gate stays" |
| BranchMin | the branch target defaults to 100 % of the branches on changed lines and <SKILL>_BRANCH_COVERAGE_MIN (a whole number 0-100) lowers it | happy, fail, edge | user A5: "A" to "Q5 What branch coverage target? (A) 100 % of branches on changed lines, a _MIN flag to lower it" |
| Lcov | branch data comes from lcov branch records (BRDA): paired-agent-tdd plan.cover is required while the check is on, dev-workflow next takes --cover-cmd '<cmd writing {out}>' and keeps it, qa-sweep reads it from its run config | happy, fail, edge | user A18: "A" to "Q18 Where does the branch check get its coverage data? (A) read lcov branch records; paired-agent-tdd keeps plan.cover and it becomes required while the check is on; dev-workflow gets next --cover-cmd '<cmd writing {out}>' kept like --test-cmd; qa-sweep reads it from its run config" |
| NoData | when the cover command writes no lcov or an lcov with no branch records for a changed source file, the check fails and names the fix; only the flag or a user answer id lets it pass | happy, fail, edge | user A19: "A" to "Q19 What if no coverage data comes back? (A) fail and name the fix (the command to add, the package to install); the flag or a user answer id (like mutation.accept) is the only way past" |
| Ignore | a coverage-ignore comment (c8, istanbul, node:coverage, pragma: no cover) on a changed line fails the check unless it carries an allow tag with a valid id | happy, fail, edge | user A20: "A" to "Q20 What about coverage-ignore comments? (A) an ignore comment on a changed line needs the same allow tag as Q7 (a DoD item id or your answer id), else the gate fails" |
| Blank | each changed JS/TS or Python test file runs once more with the source modules it imports replaced by stubs whose every export throws; a test that still passes fails the check | happy, fail, edge | user A24: "C" to "Q24 Which dynamic check do we add (A21: "can we do a dynamic check too?")? (C) both: A first as a fast fail, then B" |
| Kill | every added test kills at least one mutant of the code it tests: a test with no kill on record runs alone against the killed mutants until one fails; a test that kills none fails the check | happy, fail, edge | user A24: "C" to "Q24 Which dynamic check do we add (A21: "can we do a dynamic check too?")? (C) both: A first as a fast fail, then B" |
| Scope | the checks read only tests the branch adds or edits; untouched tests are never flagged | happy, fail, edge | user A8: "A" to "Q8 Which tests does the check read? (A) tests the branch adds or edits" |
| Where | the checks run in the paired-agent-tdd gate, in dev-workflow next out of the tdd step, and in qa-sweep before its report | happy, fail, edge | user A9: "B" to "Q9 Where does the check run? (B) A plus qa-sweep before its report" |
| Fail | every finding fails the gate (no warn-only pattern); the output lists each finding with file:line, check id and the fix | happy, fail, edge | user A10: "A" to "Q10 Fail or warn? (A) fail the gate for every pattern" |
| Flags | PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED and QA_TEST_QUALITY_CHECK_ENABLED default to true; false turns that skill's checks off; any other value stops the tool with the fix | happy, fail, edge | user A11: "A" to "Q11 Feature flag names and default? (A) per skill one switch for all test-quality checks plus one branch target: PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED, QA_TEST_QUALITY_CHECK_ENABLED (default true), and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100)" |
| Rule | rules/test-design.md holds one bullet per check with a rule id, each listed in rules/enforcers.json as enforced by the new check; the paired-agent-tdd test-writer and qa-sweep prompts link it | happy, fail, edge | user A22: "A" to "Q22 Where does the rule text live? (A) a new rules/test-design.md (no tautology, every branch, behavior not order, no cheats, opt-out tags), each bullet enforced by the new check in enforcers.json; the paired-agent-tdd test-writer and qa-sweep prompts link it" |
| E2eSkip | a test that uses a browser or app fixture (Playwright page or request, Cypress cy) skips the blank-source run and the kill check and is named in the output as e2e: dynamic checks skipped; the static checks still apply | happy, fail, edge | user A25: "A" to "Q25 How do the dynamic checks treat UI e2e tests? (A) a test that uses a browser or app fixture (Playwright page/request, Cypress cy) skips the two dynamic checks and is named in the output as "e2e: dynamic checks skipped"; static checks (order, tautology, cheats) still apply; any other test that imports no source fails the blank-source run" |
| UiState | a test that drives a browser page (Playwright page, Cypress cy) does at least one user action (click, fill, press, check, select, navigate) and asserts state after the last action (text, value, checked, visible or hidden, URL, item count); else the check fails | happy, fail, edge | user A26: "B" to "Q26 How do we hold UI tests to "check state, E2E" (A25)? (B) A plus a static check on tests that use a browser fixture: at least one user action, and at least one state assert after the last action; else the check fails (a pure render test needs an allow tag)" |
| Smoke | a smoke test that only requests the page over HTTP (Playwright request, fetch, no browser page) is exempt from UiState and needs no allow tag; it asserts status 200 and that the body is a real HTML page (an html content type and the page's own title or landmark, not only the status) | happy, fail, edge | user A26: "smoke test มันน่าจะหมายถึง webserver สามารถคืน HTML หน้าเว็บกลับมาได้ด้วย status 200 และ HTML ต้องเป็นหน้าเว็บจริง ๆ" to "Q26 How do we hold UI tests to "check state, E2E" (A25)? (B) A plus a static check on tests that use a browser fixture: at least one user action, and at least one state assert after the last action; else the check fails (a pure render test needs an allow tag)" |
| Fuzz | random and malformed test source never crashes the parser: it returns findings or a named parse error | happy, fail, edge | user A15: "A" to "Q15 Which test tiers? (A) unit per detector, fuzz on the parser (random code must not crash it), integration per gate, e2e per skill on a fixture repo" |
| Baseline | a one-time run over this repo's existing tests reports the count of flagged tests per check in the pull request | happy, fail, edge | user A16: "A" to "Q16 What outcome do we measure? (A) new tests on a branch with any flagged pattern: target 0 (gate); plus a one-time count of existing flagged tests in this repo as the baseline, reported in the PR" |
| Ci | the pull request CI is green | happy, fail, edge | user A14: "A" to "Q14 Where do we verify it? (A) [cloud] e2e on fixture repos (JS and Python) with planted cheats, plus a dogfood run over this repo's own tests; [ci] CI green" |

## Feature flag

PTDD_/WORKFLOW_/QA_TEST_QUALITY_CHECK_ENABLED (default true) and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100)

Source: user A11: "A" to "Q11 Feature flag names and default? (A) per skill one switch for all test-quality checks plus one branch target: PTDD_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_TEST_QUALITY_CHECK_ENABLED, QA_TEST_QUALITY_CHECK_ENABLED (default true), and <SKILL>_BRANCH_COVERAGE_MIN (0-100, default 100)"

## Backward compatibility

only tests a branch adds or edits are checked; an open run meets the check at its next gate

Source: user A12: "A" to "Q12 Backward compatibility? (A) the check applies only to tests the branch adds or edits (Q8); an open run gets the check at its next gate"

## Non-goals

- an npm dependency (eslint, Babel)
- Go tests
- visual or screenshot testing
- rewriting old tests
- #53, #91, #92

Source: user A13: "A" to "Q13 What is out of scope (non-goals)? (A) non-goals: no npm dependency (no eslint, no Babel; own small parser), no Go, no visual or screenshot testing, no rewrite of old tests, #53 #91 #92 stay separate"

## Verify environment

[cloud] e2e on JS and Python fixture repos with planted cheats, and a dogfood run over this repo's tests; [ci] the pull request CI green

Source: user A14: "A" to "Q14 Where do we verify it? (A) [cloud] e2e on fixture repos (JS and Python) with planted cheats, plus a dogfood run over this repo's own tests; [ci] CI green"

## Test tiers

- unit
- integration
- e2e
- fuzz

Source: user A15: "A" to "Q15 Which test tiers? (A) unit per detector, fuzz on the parser (random code must not crash it), integration per gate, e2e per skill on a fixture repo"
