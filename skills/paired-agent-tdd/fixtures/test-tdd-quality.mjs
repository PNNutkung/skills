// The fixture of the tdd.quality*.test.mjs files (ADR 0028): a planned run of one JavaScript group (src/sign.mjs and its test) through tdd.mjs in-process
// (test-fixture.mjs). test-fixture.mjs turns the test-quality check off for its shell fixtures, so each call that wants it passes ON.
import assert from 'node:assert/strict';
import { planned, put } from './test-fixture.mjs';

export const ON = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true' };
export const COVER = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} {files}';
export const TEST = 'tests/sign.test.mjs', SRC = 'src/sign.mjs';
export const SIGN = 'export const sign = n => (n > 0 ? 1 : -1);\n';
export const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\n";
export const CLEAN = `${head}// AC1 / happy\ntest('should give 1 when n is above 0 and -1 when it is 0', () => { assert.equal(sign(1), 1); assert.equal(sign(0), -1); });\n`;
export const TAUT = `${CLEAN}test('should hold the limit when it is read', () => { const limit = 3; assert.equal(limit, 3); });\n`;
export const PLAN = { cmd: 'node {file}', cover: COVER, mutation: { max: 8, budget: 30 }, dod: [{ id: 'AC1', text: 'sign gives 1 or -1', source: 'assumed', kinds: ['happy'] }],
  groups: [{ id: 'a', tests: [TEST], src: [SRC], dod: ['AC1'], after: [] }] };
export const OPTS = { files: { 'package.json': '{"type":"module"}\n' }, plan: PLAN, flags: ['--skip-preflight'] };

/** a planned run whose group a has its tests (RED done) and its code: -> fx */
export async function greenReady(t, testText, env = ON) {
  const fx = await planned(t, OPTS);
  put(fx.repo, { [TEST]: testText });
  assert.equal((await fx.tdd('red', ['--group', 'a'], env)).status, 0);
  put(fx.repo, { [SRC]: SIGN });
  return fx;
}
