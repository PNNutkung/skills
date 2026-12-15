// Integration tests for quality.mjs (ADR 0028, qa-sweep row of the Callers table): the test-quality check of the tests the sweep wrote, before its report.
// A tiny temp git repo per test: the source is committed, the written test is a new work-tree file, as in a real sweep. Run: node --test quality.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { sweepQuality } from './quality.mjs';

const { generateMutants } = await import(new URL('../mutation/mutants.mjs', import.meta.url).href);

const SRC = 'export const sign = n => (n > 0 ? 1 : -1);\n';
const HEAD = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\n";
const CLEAN = `${HEAD}test('should give 1 when n is above 0 and -1 when it is 0', () => { assert.equal(sign(1), 1); assert.equal(sign(0), -1); });\n`;
const TAUT = `${CLEAN}test('should hold the limit when it is read', () => { const limit = 3; assert.equal(limit, 3); });\n`;
const COVER = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} {files}';
const TEST = 'tests/sign.test.mjs';

/** a repo with src/sign.mjs committed and the written test in the work tree; data: findings.json with that test written for a unit gap -> {repo, run, data} */
function sweep(t, testText, extra = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'qa-tq-')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'repo'), run = join(dir, 'run');
  const put = (p, c) => { mkdirSync(dirname(join(repo, p)), { recursive: true }); writeFileSync(join(repo, p), c); };
  mkdirSync(run, { recursive: true });
  put('package.json', '{"type":"module"}\n');
  put('src/sign.mjs', SRC);
  for (const a of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'base']]) execFileSync('git', ['-C', repo, ...a]);
  put(TEST, testText);
  const mutants = generateMutants('src/sign.mjs', SRC, [1]).map(({ newLine: _n, ...m }) => ({ ...m, result: 'killed', by: TEST }));
  writeFileSync(join(run, 'mutation-g1.json'), JSON.stringify({ mutants }));
  const data = { findings: [{ id: 'G1', kind: 'test-gap', tier: 'unit' }], tests_written: [{ path: TEST, finding: 'G1' }], ...extra };
  return { repo, run, data };
}
const FULL = { cover: COVER, testCmd: 'node --test {file}', mutation: ['mutation-g1.json'] };
const check = ({ repo, run, data }, env = {}) => sweepQuality({ data, repo, head: 'HEAD', run, env: { ...process.env, QA_TEST_QUALITY_CHECK_ENABLED: '', QA_BRANCH_COVERAGE_MIN: '', ...env } });

describe('a sweep with cover in findings.json', () => {
  // Where / happy
  it('should run static, branch, blank and kill and pass when the written unit test is clean', async t => {
    const r = await check(sweep(t, CLEAN, FULL));
    assert.deepEqual([r.ok, r.findings, r.stages], [true, [], ['static', 'branch', 'blank', 'kill']], JSON.stringify(r));
  });
  // Fail / fail
  it('should list the finding with file:line, check and fix when the written test asserts a test-local constant', async t => {
    const r = await check(sweep(t, TAUT, FULL));
    assert.equal(r.ok, false);
    assert.deepEqual(r.findings.map(f => [f.check, f.file, f.line]), [['Taut', TEST, 5], ['Blank', TEST, 5]], JSON.stringify(r.findings));
    assert.ok(r.notes.includes(`${TEST}:5 should hold the limit when it is read: no mutant on the lines it ran; not checked by Kill`), JSON.stringify(r.notes)); // it calls no source (ADR 0028 Kill)
    assert.ok(r.findings.every(f => f.fix), 'each finding names its fix');
  });
  // Lcov / fail
  it('should stop with the missing field named when cover is set and testCmd or mutation is not', async t => {
    const r = await check(sweep(t, CLEAN, { cover: COVER }));
    assert.match(r.error, /findings\.json has cover, so it needs testCmd \(a test command with \{file\}\) and mutation/);
    for (const drop of ['testCmd', 'mutation']) {
      const { [drop]: _gone, ...rest } = FULL;
      assert.match((await check(sweep(t, CLEAN, rest))).error, /so it needs testCmd/, drop);
    }
    const bad = await check(sweep(t, CLEAN, { ...FULL, cover: 'node --test {files}' }));
    assert.match(bad.error, /findings\.json cover must write lcov to \{out\}/);
  });
});

describe('a sweep without cover', () => {
  // Where / edge
  it('should run only static and say why when findings.json has no cover', async t => {
    const r = await check(sweep(t, TAUT));
    assert.deepEqual(r.stages, ['static']);
    assert.deepEqual(r.findings.map(f => f.check), ['Taut']);
    assert.match(r.notes.join('\n'), /branch, blank and kill not run: findings\.json has no cover/);
  });
});

describe('a sweep whose written test is not a unit test', () => {
  // Where / fail
  it('should run only static on it when its finding is an integration gap', async t => {
    const s = sweep(t, TAUT, FULL);
    s.data.findings[0].tier = 'integration';
    const r = await check(s);
    assert.deepEqual([r.stages, r.findings.map(f => f.check)], [['static'], ['Taut']], JSON.stringify(r));
  });
});

describe('the flags', () => {
  // Flags / edge
  it('should run nothing and say it is off when QA_TEST_QUALITY_CHECK_ENABLED is false', async t => {
    assert.deepEqual(await check(sweep(t, TAUT, FULL), { QA_TEST_QUALITY_CHECK_ENABLED: 'false' }), { off: true });
  });
  // BranchMin / edge
  it('should check against the branch target of QA_BRANCH_COVERAGE_MIN when the flag is set', async t => {
    const r = await check(sweep(t, CLEAN, FULL), { QA_BRANCH_COVERAGE_MIN: '40' });
    assert.equal(r.branch.min, 40);
  });
  // Flags / fail
  it('should throw the fix when a flag value is not valid', async t => {
    await assert.rejects(check(sweep(t, CLEAN), { QA_BRANCH_COVERAGE_MIN: 'all' }), { message: 'QA_BRANCH_COVERAGE_MIN=all is not valid: use a whole number from 0 to 100' });
  });
});

describe('a missing test-quality skill', () => {
  // NoData / fail
  it('should stop with the install command, never a skip, when the skill is not found', async t => {
    const r = await check(sweep(t, CLEAN), { TEST_QUALITY_DIR: '/nonexistent-tq' });
    assert.match(r.error, /the test-quality skill is not at \/nonexistent-tq: install it .*--skill test-quality.* or set TEST_QUALITY_DIR/);
  });
  // NoData / fail
  it('should stop with the install command when the paired-agent-tdd skill is not found', async t => {
    const r = await check(sweep(t, CLEAN), { PTDD_DIR: '/nonexistent-ptdd' });
    assert.match(r.error, /the paired-agent-tdd skill is not at \/nonexistent-ptdd: install it .*--skill paired-agent-tdd.* or set PTDD_DIR/);
  });
  // Kill / fail
  it('should stop with the error of the check when the kill stage cannot load the mutation skill', async t => {
    const r = await check(sweep(t, CLEAN, FULL), { MUTATION_DIR: '/nonexistent-mut' });
    assert.match(r.error, /^test-quality: the mutation skill is not at \/nonexistent-mut/);
  });
});

describe('the tests_written entries', () => {
  // Where / edge
  it('should skip an entry with no path and check the others when one entry has an empty path', async t => {
    const s = sweep(t, TAUT);
    s.data.tests_written.push({ path: '', finding: 'G1' }, { finding: 'G1' });
    assert.deepEqual((await check(s)).findings.map(f => f.check), ['Taut']);
  });
  // Where / edge
  it('should pass with only static and say why when findings.json lists no test written and no finding', async t => {
    const s = sweep(t, CLEAN);
    const r = await check({ ...s, data: {} });
    assert.deepEqual([r.ok, r.stages, r.notes], [true, ['static'], ['no test written: nothing to check', 'branch, blank and kill not run: findings.json has no cover']]);
  });
  // Where / edge
  it('should run only static when findings.json has cover but no finding to give a written test its tier', async t => {
    const s = sweep(t, TAUT, FULL);
    delete s.data.findings;
    const r = await check(s);
    assert.deepEqual([r.stages, r.findings.map(f => f.check)], [['static'], ['Taut']]);
    assert.match(r.notes.join('\n'), /branch, blank and kill not run: no written test is a unit test/);
  });
  // Kill / edge
  it('should read the mutants of an absolute mutation path and of a file that lists none when findings.json names both', async t => {
    const s = sweep(t, CLEAN, FULL);
    writeFileSync(join(s.run, 'empty.json'), '{}');
    s.data.mutation = [join(s.run, 'mutation-g1.json'), 'empty.json'];
    const r = await check(s);
    assert.deepEqual([r.ok, r.stages], [true, ['static', 'branch', 'blank', 'kill']], JSON.stringify(r));
  });
  // Fail / edge
  it('should give the error when a written path is outside the repo', async t => {
    const s = sweep(t, CLEAN);
    s.data.tests_written.push({ path: '../outside.test.mjs', finding: 'G1' });
    assert.match((await check(s)).error, /^test-quality: refusing to snapshot \.\.\/outside\.test\.mjs: not a regular file inside the repo/);
  });
});

