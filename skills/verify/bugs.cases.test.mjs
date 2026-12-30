// The pure part of the tests of a bug (ADR 0052): the UI test tool, the test cases of an issue, and items that failed before they passed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES_TEMPLATE, issueCases, openBugs, usesUiTool } from './bugs.mjs';
import { renderSection } from './section.mjs';

// BugUi / happy
test('should say a UI test tool is used when the test imports or uses one', () => {
  const sources = [
    "import { test } from '@playwright/test';",
    'from playwright.sync_api import sync_playwright',
    "cy.visit('/'); cy.get('button').click();",
    "const puppeteer = require('puppeteer');",
    'from selenium import webdriver',
    "import { remote } from 'webdriverio';",
    "import { Selector } from 'testcafe';",
    "const { device, element, by } = require('detox');",
    'from appium import webdriver',
    "execFileSync('maestro', ['test', 'flow.yaml']);",
  ];
  for (const source of sources) assert.equal(usesUiTool(source), true, source);
});

// BugUi / fail
test('should say no UI test tool is used when the test only calls an API or a command', () => {
  for (const source of ['', "import { test } from 'node:test';\nawait fetch('http://localhost/save');", "execFileSync('node', ['cli.mjs']);"]) {
    assert.equal(usesUiTool(source), false, source);
  }
});

// BugUi / edge
test('should count the named tool when the plan gives another one', () => {
  const source = "import { open } from 'robotframework';";
  assert.equal(usesUiTool(source), false);
  assert.equal(usesUiTool(source, 'robotframework'), true);
  assert.equal(usesUiTool("import { open } from 'other';", 'robotframework'), false);
});

const UNIT = '- unit: should keep the total when two users save';
const INT = '- integration: should keep both rows when two saves meet';
const E2E = '- e2e: should show both rows when two users press Save';
const ALL = ['unit', 'integration', 'e2e'];

// BugIssue / happy
test('should miss no level when the Test cases section names a test for each', () => {
  for (const heading of ['## Test cases', '# test cases', '#### TEST CASES']) {
    assert.deepEqual(issueCases(`The bug.\n\n${heading}\n${UNIT}\n${INT}\n${E2E}\n`).missing, [], heading);
  }
});

// BugIssue / fail
test('should miss every level when the issue has no Test cases section', () => {
  for (const body of ['', 'The bug.', `## Steps\n${UNIT}\n${INT}\n${E2E}`]) assert.deepEqual(issueCases(body).missing, ALL, body);
});

// BugIssue / edge
test('should miss a level when its text is short, a placeholder or under the next heading', () => {
  const body = `## Test cases\n- unit: two words\n- integration: <the name of the integration test>\n## Notes\n${E2E}\n`;
  assert.deepEqual(issueCases(body).missing, ALL);
  assert.deepEqual(issueCases(`## Test cases\n${UNIT}\n- integration:\n${E2E}`).missing, ['integration']);
});

// BugIssue / edge
// allow: Pin BugIssue
test('should ask for all levels when the template is pasted and not filled in', () => {
  assert.match(CASES_TEMPLATE, /^#+ *test cases/im);
  for (const level of ALL) assert.match(CASES_TEMPLATE, new RegExp(`^- ${level}:`, 'm'));
  assert.deepEqual(issueCases(CASES_TEMPLATE).missing, ALL);
});

const SHA = '1a2b3c4d5e6f70819203a4b5c6d7e8f901234567';
const item = (id, result, extra = []) => renderSection({ id, env: 'cloud', run: 'node cli.mjs', result, extra, output: 'x' });
const FAILED = `failed-before: ${SHA} 20 users: 4 of 20 got an error`;

// BugTests / fail
test('should ask for a verdict when an item failed before it passed', () => {
  const md = `# Verify\n\n${item('AC3', 'pass', [FAILED])}`;
  assert.deepEqual(openBugs(md), [{
    id: 'AC3',
    why: 'AC3: it failed on 1a2b3c4 before it passed: verify.mjs find --id AC3 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"',
  }]);
});

// BugTests / happy
test('should report nothing when the item has its verdict or never failed before', () => {
  const md = item('AC1', 'pass', [FAILED, 'bug: the total was lost'])
    + item('AC2', 'pass', [FAILED, 'plan-mistake: the wrong port'])
    + item('AC4', 'pass');
  assert.deepEqual(openBugs(md), []);
});

// Accept / edge
test('should ask for no verdict when the user accepted the failure with many users, and ask when another failure came first', () => {
  const accepted = 'users accepted: A7 (20 users: 4 of 20 got an error)';
  assert.deepEqual(openBugs(item('AC3', 'pass', [accepted, FAILED])), []);
  const asks = (was, taken = accepted) => openBugs(item('AC3', 'pass', [taken, `failed-before: ${SHA} ${was}`])).length === 1;
  assert.deepEqual(['20 users: 9 of 20 got an error: slow', '20 users: users.reset failed: no disk', 'exit 1, expected 0', '5 users: 4 of 5 got an error', '20 users: the data is wrong: 3 rows lost', '20 users: 1 of 20 got an error; the data is wrong: 3 rows lost'].map(w => asks(w)), [false, true, true, true, true, true]);
  assert.equal(asks('20 users: users.reset failed: no disk', 'users accepted: A7 (20 users: users.reset failed: no disk)'), false);
});

// BugTests / edge
test('should report nothing when the item that failed has not passed yet', () => {
  assert.deepEqual(openBugs(item('AC3', 'fail', [FAILED])), []);
});

// BugCases / edge
test('should name every level when a heading stands right under the test cases', () => {
  assert.deepEqual(issueCases(`## Test cases\n## Steps\n${UNIT}\n${INT}\n${E2E}`).missing, ALL);
});
