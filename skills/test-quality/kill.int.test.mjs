// Integration tests for kill.mjs with its default runner (ADR 0028 A24, DoD Kill): a real `node --test` per test name against mutants applied in a HEAD
// tree extracted under os.tmpdir(). The mutants come from the mutation skill (a sibling folder, loaded the way kill.mjs loads it).
//   node --test skills/test-quality/kill.int.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { killCheck, loadMutation, makeRunOne } from './kill.mjs';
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
].join('\n');

function setup() {
  const r = makeRepo({ 'src/cart.mjs': SRC, 'test/cart.test.mjs': TEST });
  cleanups.push(() => r.cleanup());
  const mutants = mutation.mutants.generateMutants('src/cart.mjs', SRC, [2, 3]).map(({ newLine, ...m }) => ({ ...m, result: 'killed', by: 'test/cart.test.mjs' }));
  return { r, result: { mutants } };
}
const added = [{ file: 'test/cart.test.mjs', name: 'should sum the prices when the cart has items', line: 4 }, { file: 'test/cart.test.mjs', name: 'should be a function when imported', line: 5 }];

describe('the default runner', () => {
  // Kill / happy
  it('should flag only the test that kills no mutant when each test runs alone by name', async () => {
    const { r, result } = setup();
    const runOne = makeRunOne({ repo: r.dir, testCmd: 'node --test {file}', mutation });
    cleanups.push(runOne.close);
    const out = await killCheck({ added, mutation: result, runOne });
    assert.deepEqual(out.findings.map(f => [f.check, f.line]), [['Kill', 5]]);
    assert.deepEqual(out.notes, []);
    assert.equal(r.git('status', '--porcelain'), '');
  });

  // Kill / edge
  it('should run the whole file and note it when the command has no name filter', async () => {
    const { r, result } = setup();
    const runOne = makeRunOne({ repo: r.dir, testCmd: 'node {file}', mutation });
    cleanups.push(runOne.close);
    const out = await killCheck({ added: added.slice(1), mutation: result, runOne });
    assert.deepEqual(out.findings, []);
    assert.match(out.notes[0], /whole file/);
  });

  // Kill / edge
  it('should run a test that imports a package when the repo keeps node_modules out of git', async () => {
    const test = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { three } from 'dep';\ntest('should be three when dep is read', () => { assert.equal(three, 3); });\n";
    const r = makeRepo({ '.gitignore': 'node_modules/\n', 'test/dep.test.mjs': test });
    cleanups.push(() => r.cleanup());
    r.write({ 'node_modules/dep/package.json': '{"name":"dep","type":"module","main":"index.mjs"}', 'node_modules/dep/index.mjs': 'export const three = 3;\n' });
    const runOne = makeRunOne({ repo: r.dir, testCmd: 'node --test {file}', mutation });
    cleanups.push(runOne.close);
    assert.deepEqual(await runOne(null, 'test/dep.test.mjs', 'should be three when dep is read'), { result: 'pass' });
  });

  // Kill / fail
  it('should flag the test when its file is not committed at HEAD', async () => {
    const { r, result } = setup();
    const runOne = makeRunOne({ repo: r.dir, testCmd: 'node --test {file}', mutation });
    cleanups.push(runOne.close);
    const out = await killCheck({ added: [{ file: 'test/new.test.mjs', name: 'x', line: 1 }], mutation: result, runOne });
    assert.match(out.findings[0].message, /not in HEAD/);
  });

  // Kill / fail
  it('should flag the test when the mutant is no longer on its line at HEAD', async () => {
    const { r, result } = setup();
    const runOne = makeRunOne({ repo: r.dir, testCmd: 'node --test {file}', mutation });
    cleanups.push(runOne.close);
    const moved = { mutants: [{ ...result.mutants[0], line: 1 }] };
    const out = await killCheck({ added: added.slice(0, 1), mutation: moved, runOne });
    assert.match(out.findings[0].message, /is not on src\/cart\.mjs:1/);
  });
});

describe('loading the mutation skill', () => {
  // Kill / fail
  it('should throw with the install command when the folder has no mutation skill', async () => {
    await assert.rejects(loadMutation('/nonexistent-tq'), /npx skills add .*--skill mutation.*MUTATION_DIR/);
  });
});
