# Test design: tests that check behavior

A test must fail when the behavior breaks, and must not fail when a harmless thing changes. The test-quality check (`skills/test-quality`, [ADR 0028](../docs/adr/0028-test-quality-guard.md)) reads the tests a branch adds or edits and fails the gate on each finding below. It reads JS/TS (node --test, jest, vitest, Playwright, Cypress) and Python (pytest).

- Check only the tests that the branch adds or edits. An old test that you do not touch is not checked. When you edit a test, the test must meet every rule here. <!-- rule: test-design/scope -->
- Taut: do not assert a value that you build only from literals or constants in the test file. The assert must use a result of the code under test. The check follows one alias (`const x = NUM`) and one local helper function. <!-- rule: test-design/taut -->
- Trivial: do not compare a literal with a literal (`expect(true).toBe(true)`, `assert 1 == 1`). Such an assert always passes. <!-- rule: test-design/trivial -->
- Pin: do not compare an imported constant with a literal (`expect(MAX_RETRIES).toBe(5)`). Test the behavior that uses the constant. When the value is a contract, add an allow tag. <!-- rule: test-design/pin -->
- Copy: do not write a literal that is equal to an imported constant. Use the constant by its name, so that the test follows a new value. The check skips 0, 1, -1, true, false, the empty string and null. <!-- rule: test-design/copy -->
- NoAssert: each test has at least one assert, in the test or in a local helper that the test calls. <!-- rule: test-design/no-assert -->
- Skip: do not add `.skip`, `.only`, `.todo`, `test.fixme`, `xit` or a pytest `skip` or `xfail` mark. Make the test pass, or remove it. <!-- rule: test-design/skip -->
- Swallow: do not put an assert in a `catch` or `except` block, and do not let a `catch` hide a failed assert. Use `assert.throws`, `assert.rejects`, `expect(...).toThrow` or `pytest.raises`. <!-- rule: test-design/swallow -->
- SelfMock: do not mock the module under test. Mock only its dependencies. <!-- rule: test-design/self-mock -->
- Order: a UI test does not assert the order of sections or headings. Do not compare the texts of many elements as a list, do not pick a section by position (`nth`, `first`, `last`, `eq`, `:nth-child`), and do not snapshot the whole page. Find each section by its role and name. <!-- rule: test-design/order -->
- UiState: a test that drives a browser page does a user action (click, fill, press, check, select, goto) and then asserts the state that the action changes (text, value, checked, visible, URL, count). <!-- rule: test-design/ui-state -->
- Smoke: a test that only requests a page or an API over HTTP must assert more than the status. Assert the body (the page title, a landmark or the JSON fields) or a header too. A test that asserts only status, ok or statusCode is not a smoke test. <!-- rule: test-design/smoke -->
- Allow tag: when a DoD item asks for a pattern above (for example a sorted list), put `// allow: <check> <id>` (`# allow: <check> <id>` in Python) above the test or the line. The id must be a DoD item id or an answer id (`A<n>`) of the ADR that covers the file. Any other id is a finding (AllowId). <!-- rule: test-design/allow-tag -->
- Branch: every branch on a changed source line has a test that runs it. The target is 100 % of these branches; `<SKILL>_BRANCH_COVERAGE_MIN` (0-100) lowers it. The check reads lcov branch records (`BRDA`). <!-- rule: test-design/branch -->
- NoData: when the cover command writes no branch records for a changed source file, the check fails and names the fix. Give a cover command that writes lcov with branch data. When no tool can measure the file, the owner may answer: `// allow: NoData A<n>` (`# allow: NoData A<n>`) anywhere in the file, with an answer id of the ADR; a DoD item id is not enough. <!-- rule: test-design/no-data -->
- Ignore: a coverage-ignore comment (`c8`, `istanbul`, `node:coverage`, `# pragma: no cover`) on a changed line needs an allow tag `Ignore` with a valid id. <!-- rule: test-design/ignore -->

The dynamic checks (blank-source run and per-test kill) come in the next phase of ADR 0028; their rules come with them.
