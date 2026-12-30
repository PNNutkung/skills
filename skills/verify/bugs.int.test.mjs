// Integration (ADR 0052): an item that failed in a real run and passed after a fix needs a verdict, and a bug needs its three tests.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

const ENV = { VERIFY_PROFILE_ENABLED: 'false' };
const UNIT = 'test/total.test.mjs', INT = 'test/total.int.test.mjs', E2E = 'e2e/total.e2e.test.mjs', PASSES = 'test/empty.test.mjs';
const NAMES = { [UNIT]: 'should add every number', [INT]: 'should print the sum of all numbers', [E2E]: 'should show the sum to the user' };
const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { execFileSync } from 'node:child_process';\n";
const printed = "execFileSync(process.execPath, [new URL('../sum.mjs', import.meta.url).pathname], { encoding: 'utf8' })";
const TESTS = {
  [UNIT]: `${head}import { total } from '../src/total.mjs';\ntest('${NAMES[UNIT]}', () => assert.equal(total([1, 2, 3]), 6));\n`,
  [INT]: `${head}test('${NAMES[INT]}', () => assert.equal(${printed}, 'total=6\\n'));\n`,
  [E2E]: `${head}test('${NAMES[E2E]}', () => assert.match(${printed}, /total=6/));\n`,
  [PASSES]: `${head}import { total } from '../src/total.mjs';\ntest('should give 0 for no numbers', () => assert.equal(total([]), 0));\n`,
};
const FILES = {
  'sum.mjs': "import { total } from './src/total.mjs';\nconsole.log('total=' + total([1, 2, 3]));\n",
  'src/total.mjs': 'export const total = () => 0;\n',
};
const BUGGY = { 'src/total.mjs': 'export const total = xs => xs.slice(1).reduce((a, b) => a + b, 0);\n' };
const FIXED = { 'src/total.mjs': 'export const total = xs => xs.reduce((a, b) => a + b, 0);\n' };

const level = file => ({ file, name: NAMES[file] });
const bug = (more = {}) => ({ id: 'AC1', where: 'backend', tests: { unit: level(UNIT), integration: level(INT), e2e: level(E2E) }, ...more });
const planWith = (bugs, expect = 'total=6') => goodPlan([greet('AC1', { run: 'node sum.mjs', expect })], { testCmd: 'node --test {file}', bugs });
const verdict = sha => `AC1: it failed on ${sha} before it passed: verify.mjs find --id AC1 --bug "<what was wrong>" or --plan-mistake "<what was wrong in the plan>"`;

/** A run where AC1 fails on the buggy commit, then the fix and the tests are committed and a new run passes. */
async function fixedBug(t, { tests = TESTS } = {}) {
  const fx = makeRepo(t, { files: FILES, branch: BUGGY, env: ENV });
  const first = await fx.verify(planWith([]));
  assert.deepEqual(first.out.failed.map(f => f.id), ['AC1'], JSON.stringify(first.out));
  const sha = fx.git('rev-parse', 'HEAD').slice(0, 7);
  await fx.close();
  fx.commit({ ...FIXED, ...tests }, 'fix the total');
  await fx.open();
  fx.putPlan(planWith([bug()]));
  const second = await fx.run();
  assert.deepEqual(second.out.passed, ['AC1'], JSON.stringify(second.out));
  return { fx, sha, second };
}
const findBug = fx => fx.find('AC1', '--bug', 'the first number was lost');

/** find --bug refused with the plan's bug entry `entry`. */
async function refused(t, entry, opts) {
  const { fx, sha } = await fixedBug(t, opts);
  fx.putPlan(planWith([entry]));
  const r = await findBug(fx);
  assert.equal(r.code, 1, JSON.stringify(r.out));
  assert.doesNotMatch(fx.section('AC1'), /^(bug|test):/m);
  return { errors: r.out.errors, sha, fx };
}

describe('the verdict of a failed item', { concurrency: true }, () => {
  // BugTests / fail
  test('should ask for a verdict on run, status and close when an item failed before it passed', async t => {
    const { fx, sha, second } = await fixedBug(t);
    assert.equal(second.code, 1);
    assert.ok(second.out.open.includes(verdict(sha)), JSON.stringify(second.out.open));
    assert.match(fx.section('AC1'), new RegExp(`^failed-before: ${sha}[0-9a-f]* \\S.*$`, 'm'));
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 1);
    assert.ok(status.out.errors.includes(verdict(sha)), JSON.stringify(status.out.errors));
    const closed = await fx.close();
    assert.equal(closed.code, 1);
    assert.ok(closed.out.errors.includes(verdict(sha)), JSON.stringify(closed.out.errors));
  });

  // BugRed / happy
  test('should write the bug and three tests when each fails on the old commit and passes now', async t => {
    const { fx, sha } = await fixedBug(t);
    await fx.noneFound();
    const r = await findBug(fx);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const body = fx.section('AC1');
    assert.match(body, /^bug: the first number was lost$/m);
    for (const [lvl, file] of [['unit', UNIT], ['integration', INT], ['e2e', E2E]]) {
      assert.match(body, new RegExp(`^test: ${lvl} ${file} "${NAMES[file]}" fails on ${sha}[0-9a-f]*, passes now$`, 'm'));
    }
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
  });

  // BugTests / edge
  test('should keep the bug and test lines when the item runs again later', async t => {
    const { fx } = await fixedBug(t);
    await findBug(fx);
    const lines = () => fx.section('AC1').split('\n').filter(l => /^(bug|test):/.test(l));
    const before = lines();
    assert.equal(before.length, 4, fx.section('AC1'));
    const again = await fx.run();
    assert.deepEqual(again.out.passed, ['AC1'], JSON.stringify(again.out));
    assert.deepEqual(lines(), before);
  });

  // BugRed / fail
  test('should refuse the test when it passes on the commit where the run failed', async t => {
    const entry = bug({ tests: { unit: { file: PASSES, name: 'should give 0 for no numbers' }, integration: level(INT), e2e: level(E2E) } });
    const { errors, sha } = await refused(t, entry);
    assert.deepEqual(errors, [`AC1: ${PASSES} passes on ${sha}, where the real run failed: the test does not show the bug`]);
  });

  // BugTests / fail
  test('should name the level when the bug has no e2e test', async t => {
    const { errors, sha } = await refused(t, bug({ tests: { unit: level(UNIT), integration: level(INT) } }));
    assert.deepEqual(errors, [`AC1: this bug has no e2e test: add one that fails on ${sha} and passes now, or without: { "e2e": "A<n>" } with the user's answer`]);
  });

  // BugLevel / happy
  test('should say that the level was left out when the user answered for it', async t => {
    const { fx } = await fixedBug(t);
    fx.answers('A9: no end to end test for this one\n');
    fx.putPlan(planWith([bug({ tests: { unit: level(UNIT), integration: level(INT) }, without: { e2e: 'A9' } })]));
    const r = await findBug(fx);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^test: e2e none \(A9\)$/m);
    assert.match(fx.section('AC1'), /^test: unit test\/total\.test\.mjs "should add every number" fails on/m);
  });

  // BugLevel / fail
  test('should refuse without when its answer id is not in the answers', async t => {
    const { errors } = await refused(t, bug({ tests: { integration: level(INT), e2e: level(E2E) }, without: { unit: 'A9' } }));
    assert.deepEqual(errors, ['AC1: without.unit A9 is not in answers.md']);
  });

  // BugUi / fail
  test('should refuse the e2e test of a UI bug when it uses no UI test tool', async t => {
    const { errors } = await refused(t, bug({ where: 'ui' }));
    assert.deepEqual(errors, [`AC1: ${E2E} uses no UI test tool: a UI bug needs an e2e test with Playwright or another one ("uiTool": "<name>" in the plan)`]);
  });

  // BugTests / happy
  test('should clear the verdict when the failure was a mistake in the plan', async t => {
    const fx = makeRepo(t, { files: FILES, branch: FIXED, env: ENV });
    await fx.verify(planWith([], 'total=7'));
    const sha = fx.git('rev-parse', 'HEAD').slice(0, 7);
    fx.putPlan(planWith([]));
    const second = await fx.run();
    assert.ok(second.out.open.includes(verdict(sha)), JSON.stringify(second.out));
    await fx.noneFound();
    const r = await fx.find('AC1', '--plan-mistake', 'the plan expected the wrong sum');
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^plan-mistake: the plan expected the wrong sum$/m);
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
  });
});
