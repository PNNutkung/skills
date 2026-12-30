// End-to-end tests of the condition stage of the test-quality command (ADR 0052 DoD Cases and Langs): tq.mjs runs the cover command of a small temp repo and
// names each case of a changed condition that never ran.
//   node --test skills/test-quality/conditions.cli.e2e.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { makeRepo } from './fixtures/gitrepo.mjs';

const TQ = fileURLToPath(new URL('./tq.mjs', import.meta.url));
const COVER = 'node --test test/a.test.mjs && : > {out}';
const FIX = 'add a test that runs this case and asserts its result';
const repos = [];
after(() => repos.forEach(r => r.cleanup()));

const sourceOf = (tag = '') => `export function f(a) {\n${tag}  if (a) return 'yes';\n  return 'no';\n}\n`;
const testOf = (...args) => [
  "import { test } from 'node:test';", "import assert from 'node:assert/strict';", "import { f } from '../src/a.mjs';",
  ...args.map(a => `test('should answer when given ${a}', () => { assert.equal(f(${a}), '${a ? 'yes' : 'no'}'); });`), '',
].join('\n');

/** A repo whose branch changes `changed`; base holds the files of main. */
function repo(changed, base = {}) {
  const r = makeRepo({ 'README.md': 'x\n', ...base });
  repos.push(r);
  r.branch('feat');
  r.write(changed);
  r.commit('change');
  return r;
}

function tq(r, ...args) {
  const { NODE_TEST_CONTEXT, NODE_V8_COVERAGE, ...env } = process.env;
  void NODE_TEST_CONTEXT;
  void NODE_V8_COVERAGE;
  const p = spawnSync(process.execPath, [TQ, 'check', '--repo', r.dir, '--base', 'main', ...args], { env, encoding: 'utf8' });
  return { code: p.status, out: JSON.parse(p.stdout), lines: p.stderr.split('\n').filter(l => l.startsWith('TQ ')), stderr: p.stderr };
}
const condition = r => tq(r, '--stage', 'condition', '--cover-cmd', COVER);

describe('the condition stage', () => {
  // Cases / fail
  it('should exit 1 and name the file, the line and the case when a changed condition ran only as true', () => {
    const got = condition(repo({ 'src/a.mjs': sourceOf(), 'test/a.test.mjs': testOf(true) }));
    assert.equal(got.code, 1, got.stderr);
    assert.deepEqual(got.lines, [`TQ Condition src/a.mjs:2 "a" was never false; fix: ${FIX}`]);
    assert.deepEqual(got.out.condition, { total: 2, ran: 1 });
  });

  // Cases / happy
  it('should exit 0 and give the numbers of cases when the tests run both sides', () => {
    const got = condition(repo({ 'src/a.mjs': sourceOf(), 'test/a.test.mjs': testOf(true, false) }));
    assert.equal(got.code, 0, got.stderr);
    assert.deepEqual([got.out.findings, got.out.condition], [[], { total: 2, ran: 2 }]);
  });

  // Cases / edge
  it('should leave out the finding when an allow tag has an answer id of the ADR, and keep it for another id', () => {
    const adr = { 'docs/adr/0001-a.md': '---\ntouches:\n  - "src/**"\n---\n# A\n### A3: why\n## Definition of done\n\n- [ ] Item (happy): x\n' };
    const run = id => condition(repo({ 'src/a.mjs': sourceOf(`  // allow: Condition ${id}\n`), 'test/a.test.mjs': testOf(true) }, adr));
    const known = run('A3'), unknown = run('A9');
    assert.equal(known.code, 0, known.stderr);
    assert.deepEqual(known.out.findings, []);
    assert.equal(unknown.code, 1, unknown.stderr);
    assert.deepEqual(unknown.out.findings.filter(f => f.check === 'Condition').map(f => `${f.file}:${f.line}`), ['src/a.mjs:3']);
  });

  // Cases / edge
  it('should note a changed JavaScript file when the run gave no counts for it', () => {
    const got = condition(repo({ 'src/b.mjs': 'export const g = a => (a ? 1 : 2);\n' }, { 'test/a.test.mjs': "import { test } from 'node:test';\ntest('should pass when run', () => {});\n" }));
    assert.equal(got.code, 0, got.stderr);
    assert.ok(got.out.notes.includes('src/b.mjs: single conditions were not counted (only Node gives the counts); its branch records are checked'), JSON.stringify(got.out.notes));
  });

  // Langs / fail
  it('should note the file and give no finding when a tool changed the code before it ran', () => {
    const report = { result: [{ url: 'FILE', functions: [{ ranges: [{ startOffset: 0, endOffset: 900, count: 1 }] }] }] };
    const tool = `import { mkdirSync, writeFileSync } from 'node:fs';\nimport { resolve } from 'node:path';\nimport { pathToFileURL } from 'node:url';\nconst dir = process.env.NODE_V8_COVERAGE;\ndelete process.env.NODE_V8_COVERAGE;\nmkdirSync(dir, { recursive: true });\nwriteFileSync(dir + '/a.json', ${JSON.stringify(JSON.stringify(report))}.replace('FILE', pathToFileURL(resolve('src/a.mjs')).href));\n`;
    const r = repo({ 'src/a.mjs': sourceOf(), 'test/a.test.mjs': testOf(true) }, { 'tool.mjs': tool });
    const got = tq(r, '--stage', 'condition', '--cover-cmd', 'node tool.mjs && : > {out}');
    assert.equal(got.code, 0, got.stderr);
    assert.deepEqual(got.out.notes.filter(n => n.startsWith('src/a.mjs')), ['src/a.mjs: single conditions were not counted (a tool changed the code before it ran, so the counts do not fit the file); its branch records are checked']);
    assert.deepEqual(got.out.condition, { total: 0, ran: 0 });
  });

  // Langs / happy
  it('should note that single conditions were not counted when a Python file changed', () => {
    const got = condition(repo({ 'src/a.py': 'def f(a):\n    return 1 if a else 2\n' }, { 'test/a.test.mjs': "import { test } from 'node:test';\ntest('should pass when run', () => {});\n" }));
    assert.equal(got.code, 0, got.stderr);
    assert.ok(got.out.notes.includes('src/a.py: single conditions were not counted (only Node gives the counts); its branch records are checked'), JSON.stringify(got.out.notes));
  });

  // Cases / happy
  it('should run the condition stage when no stage is named', () => {
    const r = repo({ 'src/a.mjs': sourceOf(), 'test/a.test.mjs': testOf(true) });
    const got = tq(r, '--test-cmd', 'node --test {file}', '--cover-cmd', 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} test/a.test.mjs');
    assert.equal(got.code, 1, got.stderr);
    assert.ok(got.lines.includes(`TQ Condition src/a.mjs:2 "a" was never false; fix: ${FIX}`), got.stderr);
  });

  // Cases / edge
  it('should give null numbers when the condition stage did not run', () => {
    const got = tq(repo({ 'src/a.mjs': sourceOf() }), '--stage', 'static');
    assert.deepEqual(got.out.condition, { total: null, ran: null });
  });

  // Cases / fail
  it('should exit 2 and name the flag when the stage has no --cover-cmd', () => {
    const got = tq(repo({ 'src/a.mjs': sourceOf() }), '--stage', 'condition');
    assert.equal(got.code, 2, got.stderr);
    assert.match(got.out.error, /condition stage needs --cover-cmd/);
  });
});
