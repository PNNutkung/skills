// Integration tests for kill.mjs with its default runners (ADR 0028 A24, DoD Kill): a real `node --test` of the whole file with a JUnit report, or of one
// test by name, against mutants applied in a HEAD tree extracted under os.tmpdir(). The mutants come from the mutation skill (a sibling folder, loaded the way kill.mjs loads it).
//   node --test skills/test-quality/kill.int.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HEAP_MB, killCheck, loadMutation, makeRunner } from './kill.mjs';
import { makeRepo } from './fixtures/gitrepo.mjs';

const MUTATION_DIR = fileURLToPath(new URL('../mutation', import.meta.url));
const mutation = await loadMutation(MUTATION_DIR);
const cleanups = [];
after(async () => { for (const c of cleanups) await c(); });

const SRC = 'export function total(items) {\n  if (items.length === 0) return 0;\n  return items.reduce((s, i) => s + i.price, 0);\n}\n';
const TEST = [
  "import { test } from 'node:test';",
  "import assert from 'node:assert/strict';",
  "import { total } from '../src/cart.mjs';",
  "test('should sum the prices when the cart has items', () => { assert.equal(total([{ price: 2 }, { price: 3 }]), 5); });",
  "test('should be a function when imported', () => { assert.equal(typeof total, 'function'); });",
  "test('should give a number when the cart is empty', () => { assert.equal(typeof total([]), 'number'); });",
].join('\n');

function setup() {
  const r = makeRepo({ 'src/cart.mjs': SRC, 'test/cart.test.mjs': TEST });
  cleanups.push(() => r.cleanup());
  const mutants = mutation.mutants.generateMutants('src/cart.mjs', SRC, [2, 3]).map(({ newLine, ...m }) => ({ ...m, result: 'killed', by: 'test/cart.test.mjs' }));
  return { r, result: { mutants } };
}
const added = [{ file: 'test/cart.test.mjs', name: 'should sum the prices when the cart has items', line: 4 }, { file: 'test/cart.test.mjs', name: 'should be a function when imported', line: 5 }];
const runner = (r, testCmd = 'node --test {file}', more = {}) => {
  const out = makeRunner({ repo: r.dir, testCmd, mutation, ...more });
  cleanups.push(out.close);
  return out;
};

describe('the default runners', () => {
  // Kill / happy
  it('should flag the test that runs a mutant line and kills nothing and note the test that runs none when the file runs whole', async () => {
    const { result } = setup();
    const PY = 'def f(x):\n    return x + 1\n';
    const r = makeRepo({ 'src/cart.mjs': SRC, 'test/cart.test.mjs': TEST, 'tool.py': PY });
    cleanups.push(() => r.cleanup());
    const empty = { file: 'test/cart.test.mjs', name: 'should give a number when the cart is empty', line: 6 };
    const py = { ...mutation.mutants.generateMutants('tool.py', PY, [2]).map(({ newLine, ...m }) => m)[0], result: 'killed', by: 'test/test_tool.py' };
    const out = await killCheck({ added: [...added, empty], mutation: { mutants: [...result.mutants, py] }, ...runner(r), jobs: 2 });
    assert.deepEqual(out.findings.map(f => [f.check, f.line]), [['Kill', 6]]);
    assert.deepEqual(out.notes, ['test/cart.test.mjs:5 should be a function when imported: no mutant on the lines it ran; not checked by Kill']);
    assert.equal(r.git('status', '--porcelain'), '');
  });

  // Kill / happy
  it('should flag only the test that kills no mutant when each test runs alone by name', async () => {
    const { r, result } = setup();
    const { runOne } = runner(r);
    const out = await killCheck({ added, mutation: result, runOne });
    assert.deepEqual(out.findings.map(f => [f.check, f.line]), [['Kill', 5]]);
  });

  // Kill / edge
  it('should report only the named tests when the whole-file run is given names', async () => {
    const { r } = setup();
    const { runFile } = runner(r);
    const out = await runFile(null, 'test/cart.test.mjs', 0, ['should be a function when imported']);
    assert.deepEqual(out.results.filter(x => x.status !== 'skipped').map(x => [x.name, x.status]), [['should be a function when imported', 'passed']]);
  });

  // Kill / edge
  it('should give the lines the named tests ran when the run has no mutant', async () => {
    const { r } = setup();
    const { runFile } = runner(r);
    const fnOnly = await runFile(null, 'test/cart.test.mjs', 0, ['should be a function when imported']);
    const sum = await runFile(null, 'test/cart.test.mjs', 0, ['should sum the prices when the cart has items']);
    const ms = mutation.mutants.generateMutants('src/cart.mjs', SRC, [2, 3]);
    assert.deepEqual(ms.map(m => [fnOnly.ran(m), sum.ran(m)]), ms.map(() => [false, true]));
    assert.equal(fnOnly.ran({ id: 'X-0', file: 'src/other.mjs', line: 1 }), false);
    assert.equal(fnOnly.ran({ id: 'X-0', file: 'src/other.py', line: 1 }), true, 'V8 coverage never lists a Python file: it is tried');
    assert.equal(fnOnly.reached({ id: 'X-0', file: 'src/other.py', line: 1 }), false, 'a node test imports no Python file');
    assert.deepEqual(ms.map(m => [fnOnly.reached(m), sum.reached(m)]), ms.map(() => [false, true]));
  });

  // Kill / edge
  it('should give the lines the tests ran when the temp folder is reached through a symlink', async () => {
    const { r } = setup();
    const real = mkdtempSync(join(tmpdir(), 'tq-real-')), link = `${real}-link`;
    symlinkSync(real, link);
    cleanups.push(() => { rmSync(link, { force: true }); rmSync(real, { recursive: true, force: true }); });
    const before = process.env.TMPDIR;
    process.env.TMPDIR = link; // macOS: os.tmpdir() is /var/..., a symlink to /private/var/..., and V8 coverage names the real path
    let run;
    try { run = runner(r); } finally { if (before === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = before; }
    const out = await run.runFile(null, 'test/cart.test.mjs', 0, ['should sum the prices when the cart has items']);
    assert.ok(mutation.mutants.generateMutants('src/cart.mjs', SRC, [2, 3]).every(m => out.ran(m)));
  });

  // Kill / edge
  it('should give the lines of the sources when the test deletes a module it ran', async () => {
    const test = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { writeFileSync, rmSync } from 'node:fs';\nimport { total } from '../src/cart.mjs';\ntest('should sum when a temp module ran', async () => { writeFileSync('tmp.mjs', 'export const x = 1;\\n'); const { x } = await import('../tmp.mjs'); rmSync('tmp.mjs'); assert.equal(total([{ price: x }]), 1); });\n";
    const r = makeRepo({ 'src/cart.mjs': SRC, 'test/tmp.test.mjs': test });
    cleanups.push(() => r.cleanup());
    const out = await runner(r).runFile(null, 'test/tmp.test.mjs', 0, ['should sum when a temp module ran']);
    assert.deepEqual([out.results[0].status, out.ran(mutation.mutants.generateMutants('src/cart.mjs', SRC, [3])[0]), out.ran({ id: 'X-0', file: 'tmp.mjs', line: 1 })], ['passed', true, false]);
  });

  // Kill / edge
  it('should give no lines when the command is not node --test', async () => {
    const { r } = setup();
    const { runFile } = runner(r, 'npx --no-install vitest run {file}');
    assert.equal((await runFile(null, 'test/cart.test.mjs', 0)).ran, undefined);
  });

  // Kill / edge
  it('should put the source back after a mutant run when the same tree runs again', async () => {
    const { r, result } = setup();
    const { runFile } = runner(r);
    const sum = 'should sum the prices when the cart has items';
    const status = async m => (await runFile(m, 'test/cart.test.mjs', 0)).results.find(x => x.name === sum).status;
    assert.deepEqual([await status(result.mutants[0]), await status(null)], ['failed', 'passed']);
  });

  // Kill / edge
  it('should cap the heap when a mutant is applied and leave it as it is when none is', async () => {
    const test = `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from '../src/cart.mjs';\ntest('should see the cap when it runs', () => { assert.equal(typeof total, 'function'); assert.match(process.env.NODE_OPTIONS ?? '', /--max-old-space-size=${HEAP_MB}/); });\n`;
    const r = makeRepo({ 'src/cart.mjs': SRC, 'test/cap.test.mjs': test });
    cleanups.push(() => r.cleanup());
    const env = { ...process.env };
    delete env.NODE_OPTIONS;
    const { runFile } = runner(r, 'node --test {file}', { env });
    const m = { ...mutation.mutants.generateMutants('src/cart.mjs', SRC, [2])[0] };
    assert.deepEqual([(await runFile(null, 'test/cap.test.mjs', 0)).results[0].status, (await runFile(m, 'test/cap.test.mjs', 0)).results[0].status], ['failed', 'passed']);
  });

  // Kill / edge
  it('should run each test alone and note it when the command has no per-test report and no name filter', async () => {
    const { r, result } = setup();
    const out = await killCheck({ added: added.slice(1), mutation: result, ...runner(r, 'node {file}') });
    assert.deepEqual(out.findings, []);
    assert.deepEqual(out.notes.map(n => n.replace(/:.*/, '')), ['test/cart.test.mjs', 'test/cart.test.mjs']);
    assert.match(out.notes.join('\n'), /no per-test results[\s\S]*whole file/);
  });

  // Kill / edge
  it('should run the whole file once for each mutant when the runner cannot pick a test by name', async () => {
    const { r, result } = setup();
    const count = join(mkdtempSync(join(tmpdir(), 'tq-count-')), 'runs');
    cleanups.push(() => rmSync(count, { force: true }));
    const { runOne } = runner(r, `echo run >> ${count}; node {file}`);
    const [a, b] = added.map(t => t.name);
    const m = result.mutants[0];
    const got = [await runOne(null, 'test/cart.test.mjs', a, 0), await runOne(null, 'test/cart.test.mjs', b, 1), await runOne(m, 'test/cart.test.mjs', a, 0), await runOne(m, 'test/cart.test.mjs', b, 1)];
    assert.deepEqual(got.map(x => x.result), ['pass', 'pass', 'fail', 'fail']);
    assert.equal(readFileSync(count, 'utf8'), 'run\nrun\n');
  });

  // Kill / edge
  it('should run a test that imports a package when the repo keeps node_modules out of git', async () => {
    const test = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { three } from 'dep';\ntest('should be three when dep is read', () => { assert.equal(three, 3); });\n";
    const r = makeRepo({ '.gitignore': 'node_modules/\n', 'test/dep.test.mjs': test });
    cleanups.push(() => r.cleanup());
    r.write({ 'node_modules/dep/package.json': '{"name":"dep","type":"module","main":"index.mjs"}', 'node_modules/dep/index.mjs': 'export const three = 3;\n' });
    const { runOne, runFile } = runner(r);
    assert.deepEqual(await runOne(null, 'test/dep.test.mjs', 'should be three when dep is read', 0), { result: 'pass' });
    assert.deepEqual((await runFile(null, 'test/dep.test.mjs', 1)).results.map(x => x.status), ['passed']);
  });

  // Kill / fail
  it('should flag the test when its file is not committed at HEAD', async () => {
    const { r, result } = setup();
    const out = await killCheck({ added: [{ file: 'test/new.test.mjs', name: 'x', line: 1 }], mutation: result, ...runner(r) });
    assert.match(out.findings[0].message, /not in HEAD/);
  });

  // Kill / fail
  it('should flag the test when the mutant is no longer on its line at HEAD', async () => {
    const { r, result } = setup();
    const moved = { mutants: [{ ...result.mutants[0], line: 1 }] };
    const out = await killCheck({ added: added.slice(0, 1), mutation: moved, ...runner(r) });
    assert.match(out.findings[0].message, /is not on src\/cart\.mjs:1/);
  });
});

describe('loading the mutation skill', () => {
  // Kill / fail
  // allow: Kill A31
  it('should throw with the install command when the folder has no mutation skill', async () => {
    await assert.rejects(loadMutation('/nonexistent-tq'), /npx skills add .*--skill mutation.*MUTATION_DIR/);
  });
});
