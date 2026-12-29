// Integration tests for blank.mjs blankRun (ADR 0028 DoD Blank): a real `node --test` (and pytest when it is installed) on a tiny fixture repo under
// os.tmpdir(), with every imported source module stubbed. A test that checks the code fails there; a tautology still passes and is a Blank finding.
//   node --test skills/test-quality/blank.int.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { blankRun } from './blank.mjs';
import { makeRepo } from './fixtures/gitrepo.mjs';

const repos = [];
after(() => repos.forEach(r => r.cleanup()));
const repo = files => { const r = makeRepo(files); repos.push(r); return r; };
const names = r => r.findings.map(f => `${f.check}:${f.line}`);

const SRC = { 'src/cart.mjs': 'export const MAX = 3;\nexport function total(items) { return items.reduce((s, i) => s + i.price, 0); }\n' };
const JS_TEST = [
  "import { test } from 'node:test';",
  "import assert from 'node:assert/strict';",
  "import { total, MAX } from '../src/cart.mjs';",
  '',
  "test('should sum the prices when the cart has items', () => { assert.equal(total([{ price: 2 }, { price: 3 }]), 5); });",
  "test('should hold three when the limit is read', () => { const limit = 3; assert.equal(limit, 3); });",
  "test('should be a function when imported', () => { assert.equal(typeof total, 'function'); });",
].join('\n');

describe('a node --test file', () => {
  // Blank / happy
  it('should flag the tests that still pass and not the real test when the sources are stubs', async () => {
    const r = repo({ ...SRC, 'test/cart.test.mjs': JS_TEST });
    const out = await blankRun({ repo: r.dir, file: 'test/cart.test.mjs', lang: 'mjs', testCmd: 'node --test {file}' });
    assert.deepEqual(names(out), ['Blank:6', 'Blank:7']);
    assert.deepEqual(out.passed, ['should hold three when the limit is read', 'should be a function when imported']);
    assert.equal(r.git('status', '--porcelain'), '');
  });

  // Blank / edge
  it('should stop a test after 120 seconds when no timeout is given', async t => {
    const r = repo({ ...SRC, 'test/cart.test.mjs': JS_TEST }), delays = [], real = globalThis.setTimeout;
    t.mock.method(globalThis, 'setTimeout', (fn, ms, ...rest) => { delays.push(ms); return real(fn, ms, ...rest); });
    await blankRun({ repo: r.dir, file: 'test/cart.test.mjs', lang: 'mjs', testCmd: ': {file}' });
    assert.ok(delays.includes(120_000), delays.join());
  });

  // Blank / fail
  it('should give no finding when every test uses the code', async () => {
    const r = repo({ ...SRC, 'test/cart.test.mjs': JS_TEST.split('\n').slice(0, 5).join('\n') });
    const out = await blankRun({ repo: r.dir, file: 'test/cart.test.mjs', lang: 'mjs', testCmd: 'node --test {file}' });
    assert.deepEqual(out.findings, []);
  });

  // Blank / fail
  it('should give no finding when the real tests use a source in a helpers folder or with config in its name', async () => {
    const r = repo({
      'src/helpers/sum.mjs': 'export const sum = (a, b) => a + b;\n', 'src/loadConfig.mjs': 'export const port = c => c.port ?? 80;\n',
      'test/sum.test.mjs': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sum } from '../src/helpers/sum.mjs';\nimport { port } from '../src/loadConfig.mjs';\ntest('should add when two numbers', () => { assert.equal(sum(2, 3), 5); });\ntest('should read the port when it is set', () => { assert.equal(port({ port: 8 }), 8); });\n",
    });
    const out = await blankRun({ repo: r.dir, file: 'test/sum.test.mjs', lang: 'mjs', testCmd: 'node --test {file}' });
    assert.deepEqual([out.findings, out.passed], [[], []]);
  });

  // Blank / edge
  it('should flag every passing test when the file imports no source module', async () => {
    const r = repo({ 'test/lone.test.mjs': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('should be two when one plus one', () => { assert.equal(1 + 1, 2); });\n" });
    const out = await blankRun({ repo: r.dir, file: 'test/lone.test.mjs', lang: 'mjs', testCmd: 'node --test {file}', changed: new Set([3]) });
    assert.deepEqual(names(out), ['Blank:3']);
  });

  // Blank / edge
  it('should decide by the exit code and say so when the runner has no per-test report', async () => {
    const r = repo({ 'test/lone.test.mjs': "import { test } from 'node:test';\ntest('should pass when empty', () => {});\n" });
    const out = await blankRun({ repo: r.dir, file: 'test/lone.test.mjs', lang: 'mjs', testCmd: 'node {file}' });
    assert.deepEqual(names(out), ['Blank:2']);
    assert.match(out.note, /no per-test report/);
  });
});

const pytest = spawnSync('python3', ['-m', 'pytest', '--version'], { encoding: 'utf8' }).status === 0;
describe('a pytest file', { skip: pytest ? false : 'python3 with pytest is not installed; the e2e verify covers Python' }, () => {
  // Blank / happy
  it('should flag the tautology and not the real test when the sources are stubs', async () => {
    const r = repo({
      'app/__init__.py': '', 'app/cart.py': 'MAX = 3\ndef total(items):\n    return sum(items)\n',
      'tests/test_cart.py': 'from app.cart import total, MAX\n\ndef test_should_sum_when_items():\n    assert total([2, 3]) == 5\n\ndef test_should_hold_three_when_read():\n    limit = 3\n    assert limit == 3\n',
    });
    const out = await blankRun({ repo: r.dir, file: 'tests/test_cart.py', lang: 'py', testCmd: 'python3 -m pytest -q {file}' });
    assert.deepEqual(names(out), ['Blank:6']);
    assert.equal(r.git('status', '--porcelain'), '');
  });
});
