// Integration (ADR 0054): checkBug names the failed assert of a red Node test. The reporter is given, because its default is not the same in each version of Node.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { checkBug } from './bugs.mjs';
import { makeRepo } from './fixtures/realrun.mjs';

const NAME = 'should add the rows';
const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { existsSync } from 'node:fs';\n";
const FILES = {
  'test/good.test.mjs': `${head}test('${NAME}', () => assert.ok(existsSync('fixed.txt')));\n`,
  'test/red.test.mjs': `${head}test('should pass: no error: here', () => {});\ntest('${NAME}', () => assert.equal(1, 2));\n`,
  'test/other.test.mjs': `${head}test(existsSync('fixed.txt') ? '${NAME}' : 'should be another', () => assert.equal(existsSync('fixed.txt') ? 2 : 1, 2));\n`,
};

/** The tests come with the fix; the unit test is `file`. */
async function check(t, file) {
  const fx = makeRepo(t), failedAt = fx.git('rev-parse', 'HEAD'), good = { file: 'test/good.test.mjs', name: NAME };
  fx.commit({ ...FILES, 'fixed.txt': 'x\n' }, 'fix');
  const r = await checkBug({ id: 'AC1', where: 'backend', tests: { unit: { file, name: NAME }, integration: good, e2e: good } },
    { repo: fx.repo, runDir: join(fx.base, 'run'), failedAt, testCmd: 'node --test --test-reporter=tap {file}', env: fx.env, timeoutSec: 20 });
  return { r, sha: failedAt.slice(0, 7) };
}

describe('the reason of a red test', { concurrency: true }, () => {
  // RedReason / happy
  test('should name the failed assert when a test of a bug is red now', async t => {
    const { r } = await check(t, 'test/red.test.mjs');
    assert.deepEqual(r, { errors: ['AC1: test/red.test.mjs does not pass now: Expected values to be strictly equal: 1 !== 2'], lines: [] });
  });

  // RedReason / fail
  test('should name the failed assert when the old code fails before it gets to the test', async t => {
    const { r, sha } = await check(t, 'test/other.test.mjs');
    assert.deepEqual(r, { errors: [`AC1: test/other.test.mjs fails on ${sha} before it gets to "${NAME}": Expected values to be strictly equal: 1 !== 2`], lines: [] });
  });
});
