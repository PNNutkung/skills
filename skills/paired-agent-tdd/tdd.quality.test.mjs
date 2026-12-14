// ADR 0028 (test-quality guard) in the paired-agent-tdd gates: `plan` needs plan.cover while the check is on, each GREEN gate runs static, branch and blank
// on the group's tests, the final gate runs kill after its mutation run, and every finding closes the gate as a gap. tdd.mjs in-process (fixtures/test-fixture.mjs)
// on a tiny JavaScript group; the fixture turns the check off for its shell fixtures, so each call here sets it on.
//   node --test skills/paired-agent-tdd/tdd.quality.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fixture, planned, put } from './fixtures/test-fixture.mjs';

const ON = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'true' };
const COVER = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out} {files}';
const TEST = 'tests/sign.test.mjs', SRC = 'src/sign.mjs';
const SIGN = 'export const sign = n => (n > 0 ? 1 : -1);\n';
const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sign } from '../src/sign.mjs';\n";
const CLEAN = `${head}// AC1 / happy\ntest('should give 1 when n is above 0 and -1 when it is 0', () => { assert.equal(sign(1), 1); assert.equal(sign(0), -1); });\n`;
const TAUT = `${CLEAN}test('should hold the limit when it is read', () => { const limit = 3; assert.equal(limit, 3); });\n`;
const PLAN = { cmd: 'node {file}', cover: COVER, mutation: { max: 8, budget: 30 }, dod: [{ id: 'AC1', text: 'sign gives 1 or -1', source: 'assumed', kinds: ['happy'] }],
  groups: [{ id: 'a', tests: [TEST], src: [SRC], dod: ['AC1'], after: [] }] };
const OPTS = { files: { 'package.json': '{"type":"module"}\n' }, plan: PLAN, flags: ['--skip-preflight'] };

/** a planned run whose group a has its tests (RED done) and its code: -> fx */
async function greenReady(t, testText, env = ON) {
  const fx = await planned(t, OPTS);
  put(fx.repo, { [TEST]: testText });
  assert.equal((await fx.tdd('red', ['--group', 'a'], env)).status, 0);
  put(fx.repo, { [SRC]: SIGN });
  return fx;
}

describe('the GREEN gate', () => {
  // Where / happy
  it('should run static, branch and blank and stay ok when the group tests are clean', async t => {
    const fx = await greenReady(t, CLEAN);
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    assert.equal(r.status, 0, r.err);
    const g = fx.gate('a.green.json');
    assert.equal(g.ok, true, JSON.stringify(g.reasons));
    assert.deepEqual([g.testQuality.stages, g.testQuality.findings], [['static', 'branch', 'blank'], []]);
    assert.match(r.out, /test-quality \(static, branch, blank\): 0 finding\(s\); branches on changed lines 100%, min 100%/);
  });

  // Fail / fail
  it('should close the gate and list each finding with file:line and fix when a group test asserts a test-local constant', async t => {
    const fx = await greenReady(t, TAUT);
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    const g = fx.gate('a.green.json');
    assert.equal(g.ok, false);
    assert.ok(g.reasons.includes('test-quality: 1 finding(s): fix each one (testQuality.findings)'), JSON.stringify(g.reasons));
    assert.deepEqual(g.testQuality.findings.map(f => `${f.check} ${f.file}:${f.line}`), [`Taut ${TEST}:6`]);
    assert.match(r.out, /^ {4}TQ Taut tests\/sign\.test\.mjs:6 .*; fix: /m);
  });

  // BranchMin / happy
  it('should pass an uncovered branch when PTDD_BRANCH_COVERAGE_MIN lowers the target', async t => {
    const fx = await greenReady(t, `${head}// AC1 / happy\ntest('should give 1 when n is above 0', () => { assert.equal(sign(5), 1); });\n`);
    await fx.tdd('green', ['--group', 'a'], ON);
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings.map(f => f.check), ['Branch']);
    await fx.tdd('green', ['--group', 'a'], { ...ON, PTDD_BRANCH_COVERAGE_MIN: '0' });
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings, []);
  });

  // Where / edge
  it('should skip the check with the reason when the run is --quick', async t => {
    const fx = await greenReady(t, TAUT);
    const r = await fx.tdd('green', ['--group', 'a', '--quick'], ON);
    assert.deepEqual(fx.gate('a.green.json').testQuality, { reason: 'skipped (--quick)' });
    assert.match(r.out, /test-quality: skipped \(--quick\)/);
  });

  // Flags / edge
  it('should print that the check is off and keep no result when PTDD_TEST_QUALITY_CHECK_ENABLED is false', async t => {
    const off = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'false' };
    const fx = await greenReady(t, TAUT, off);
    const r = await fx.tdd('green', ['--group', 'a'], off);
    assert.match(r.out, /^ {2}test-quality: off \(PTDD_TEST_QUALITY_CHECK_ENABLED=false\)$/m);
    assert.equal(fx.gate('a.green.json').testQuality, undefined);
  });

  // Flags / fail
  it('should exit 2 with the fix when a test-quality flag value is not valid', async t => {
    const fx = await greenReady(t, CLEAN);
    for (const [name, value] of [['PTDD_TEST_QUALITY_CHECK_ENABLED', 'yes'], ['PTDD_BRANCH_COVERAGE_MIN', '200']]) {
      const r = await fx.tdd('green', ['--group', 'a'], { [name]: value });
      assert.equal(r.status, 2, name);
      assert.match(r.err, new RegExp(`${name}=${value} is not valid`));
    }
  });
});

describe('the GREEN gate details', () => {
  // Fail / edge
  it('should print the first 8 findings and keep all of them in the gate file when there are 9', async t => {
    const many = Array.from({ length: 9 }, (_, i) => `test('t${i}', () => { const x = ${i + 2}; assert.equal(x, ${i + 2}); });\n`).join('');
    const fx = await greenReady(t, CLEAN + many);
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings.map(f => f.check), Array(9).fill('Taut'));
    assert.equal(r.out.split('\n').filter(l => /^ {4}TQ Taut /.test(l)).length, 8, r.out);
  });

  // Lcov / happy
  it('should run the cover command with the plan env when plan.env sets a variable', async t => {
    const plan = { ...PLAN, env: ['TQ_COVER_ON=yes=1'], cover: `test "$TQ_COVER_ON" = "yes=1" && ${COVER}` };
    const fx = await planned(t, { ...OPTS, plan });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], ON);
    put(fx.repo, { [SRC]: SIGN });
    await fx.tdd('green', ['--group', 'a'], ON);
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings, []);
  });

  // Where / edge
  it('should run the check again when the cache entry of a reused gate has no test-quality result', async t => {
    const fx = await greenReady(t, TAUT);
    await fx.tdd('green', ['--group', 'a', '--reuse'], ON); // a miss: the full run stores its entry
    const file = join(fx.run, 'gates', 'a.green.cache.json');
    writeFileSync(file, readFileSync(file, 'utf8').replace(/,?"tq":\{.*?"stages":\[[^\]]*\]\}/, ''));
    assert.doesNotMatch(readFileSync(file, 'utf8'), /"tq":/);
    await fx.tdd('green', ['--group', 'a', '--reuse'], ON);
    const g = fx.gate('a.green.json');
    assert.deepEqual([g.reused, g.testQuality.findings.map(f => f.check)], [true, ['Taut']]);
  });

  // Where / edge
  it('should run the check after the probes, one part at a time, when ZT_TEST_PROCESS_MAX is too small to run them together', async t => {
    const fx = await greenReady(t, TAUT);
    await fx.tdd('green', ['--group', 'a'], { ...ON, ZT_TEST_PROCESS_MAX: '1' });
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings.map(f => `${f.check} ${f.file}:${f.line}`), [`Taut ${TEST}:6`]);
  });

  // Lcov / edge
  it('should read the same lcov for the changed-line coverage and the branch check when plan.cover writes both kinds of record', async t => {
    const plan = { ...PLAN, cover: "printf 'SF:src/sign.mjs\\nDA:1,0\\nBRDA:1,0,0,1\\nend_of_record\\n' > {out}" };
    const fx = await planned(t, { ...OPTS, plan });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], ON);
    put(fx.repo, { [SRC]: SIGN });
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    const g = fx.gate('a.green.json');
    assert.deepEqual([g.coverage.uncovered, g.testQuality.findings, g.testQuality.branch.pct], [{ [SRC]: [1] }, [], 100]);
    assert.match(r.out, /; uncovered src\/sign\.mjs:1$/m);
  });

  // Where / edge
  it('should check the JavaScript of the group and leave a changed shell file to the mutation gate when the group has both', async t => {
    const plan = { ...PLAN, groups: [{ ...PLAN.groups[0], src: [SRC, 'src/run.sh'] }] };
    const fx = await planned(t, { ...OPTS, plan });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], ON);
    put(fx.repo, { [SRC]: SIGN, 'src/run.sh': 'echo run\n' });
    await fx.tdd('green', ['--group', 'a'], ON);
    const g = fx.gate('a.green.json');
    assert.deepEqual([g.mutation.noMutants, g.testQuality.findings], [['src/run.sh'], []]);
  });

  // Where / edge
  it('should name the skipped file and its reason on the gate line and keep its static finding when the group test is an e2e test', async t => {
    const e2e = `${head}// AC1 / happy\ntest('should give 1 when n is above 0 and -1 when it is 0', ({ page }) => { void page; assert.equal(sign(1), 1); assert.equal(sign(0), -1); });\n`;
    const fx = await greenReady(t, e2e);
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    assert.deepEqual(fx.gate('a.green.json').testQuality.skipped, [{ file: TEST, reason: 'e2e: dynamic checks skipped' }]);
    assert.match(r.out, /test-quality \(static, branch, blank\): 1 finding\(s\); branches on changed lines 100%, min 100%; skipped tests\/sign\.test\.mjs \(e2e: dynamic checks skipped\)$/m);
  });

  // BranchMin / edge
  it('should run the gate again, not reuse it, when PTDD_BRANCH_COVERAGE_MIN changed since a --retest run of a plan with no mutation settings stored it', async t => {
    const fx = await planned(t, { ...OPTS, plan: { ...PLAN, mutation: undefined } });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], ON);
    put(fx.repo, { [SRC]: SIGN });
    await fx.tdd('green', ['--group', 'a', '--retest', '--reuse'], ON);
    await fx.tdd('green', ['--group', 'a', '--retest', '--reuse'], ON);
    const same = fx.gate('a.green.json').reused;
    await fx.tdd('green', ['--group', 'a', '--retest', '--reuse'], { ...ON, PTDD_BRANCH_COVERAGE_MIN: '50' });
    const g = fx.gate('a.green.json');
    assert.deepEqual([same, g.reused, g.testQuality.branch.min], [true, undefined, 50]);
  });

  // Flags / edge
  it('should reuse the stored gate when the check is off and the plan has no cover and no mutation settings', async t => {
    const off = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'false' };
    const fx = await planned(t, { ...OPTS, plan: { ...PLAN, cover: undefined, mutation: undefined } });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], off);
    put(fx.repo, { [SRC]: SIGN });
    await fx.tdd('green', ['--group', 'a', '--reuse'], off);
    await fx.tdd('green', ['--group', 'a', '--reuse'], off);
    const g = fx.gate('a.green.json');
    assert.deepEqual([g.ok, g.reused, g.testQuality], [true, true, undefined]);
  });
});

describe('plan.cover', () => {
  // Lcov / fail
  it('should refuse the plan and name cover when the check is on and the plan has no cover', async t => {
    const { cover: _cover, ...noCover } = PLAN;
    const fx = fixture(t, { ...OPTS, plan: noCover });
    const r = await fx.tdd('plan', ['--plan', `${fx.dir}/plan.json`, '--skip-preflight'], ON);
    assert.equal(r.status, 2);
    assert.match(r.err, /cover is required while the test-quality check is on \(PTDD_TEST_QUALITY_CHECK_ENABLED\)/);
  });

  // Rule / happy
  it('should pass testQuality to the Workflow args when the check is on and the plan has cover', async t => {
    const fx = fixture(t, OPTS);
    const r = await fx.tdd('plan', ['--plan', `${fx.dir}/plan.json`, '--skip-preflight'], ON);
    assert.equal(r.status, 0, r.err);
    assert.equal(JSON.parse(r.out).testQuality, true);
  });

  // Rule / edge
  it('should pass testQuality next to the agent cap and the speed flags, and no dodTag, when the flags set them and turn the DoD tag off', async t => {
    const fx = fixture(t, OPTS);
    const r = await fx.tdd('plan', ['--plan', `${fx.dir}/plan.json`, '--skip-preflight'], { ...ON, PTDD_AGENT_MAX: '3', PTDD_GATE_REUSE_ENABLED: 'true', PTDD_DOD_TAG_ENABLED: 'false' });
    assert.equal(r.status, 0, r.err);
    const args = JSON.parse(r.out);
    assert.deepEqual([args.testQuality, args.agentCap, args.speed?.gateReuse, 'dodTag' in args], [true, 3, true, false]);
  });

  // Rule / fail
  it('should leave testQuality out of the Workflow args when the check is off', async t => {
    const fx = fixture(t, OPTS);
    const r = await fx.tdd('plan', ['--plan', `${fx.dir}/plan.json`, '--skip-preflight'], { PTDD_TEST_QUALITY_CHECK_ENABLED: 'false' });
    assert.equal(r.status, 0, r.err);
    assert.equal('testQuality' in JSON.parse(r.out), false);
  });

  // Lcov / edge
  it('should close the gate and name plan.cover when an open run has no cover and the check is on', async t => {
    const { cover: _cover, ...noCover } = PLAN;
    const fx = await planned(t, { ...OPTS, plan: noCover });
    put(fx.repo, { [TEST]: CLEAN });
    await fx.tdd('red', ['--group', 'a'], ON);
    put(fx.repo, { [SRC]: SIGN });
    await fx.tdd('green', ['--group', 'a'], ON);
    assert.match(fx.gate('a.green.json').reasons.join('\n'), /plan\.cover is missing: the test-quality check needs a cover command/);
  });
});

describe('the final gate', () => {
  // Where / happy
  it('should run kill after the mutation run and stay ok when each added test kills a mutant', async t => {
    const fx = await greenReady(t, CLEAN);
    await fx.tdd('green', ['--group', 'a'], ON);
    const r = await fx.tdd('final', [], ON);
    const f = fx.gate('final.json');
    assert.equal(f.ok, true, `${JSON.stringify(f.reasons)}\n${r.out}`);
    assert.deepEqual([f.testQuality.stages, f.testQuality.findings], [['kill'], []]);
  });

  // Flags / edge
  it('should print that the check is off at final when PTDD_TEST_QUALITY_CHECK_ENABLED is false', async t => {
    const off = { PTDD_TEST_QUALITY_CHECK_ENABLED: 'false' };
    const fx = await greenReady(t, CLEAN, off);
    await fx.tdd('green', ['--group', 'a'], off);
    const r = await fx.tdd('final', [], off);
    assert.match(r.out, /^ {2}test-quality: off \(PTDD_TEST_QUALITY_CHECK_ENABLED=false\)$/m);
    assert.equal(fx.gate('final.json').testQuality, undefined);
  });

  // Fail / edge
  it('should name kill as not run when the final gate runs no mutation', async t => {
    const fx = await greenReady(t, CLEAN);
    await fx.tdd('green', ['--group', 'a'], ON);
    const r = await fx.tdd('final', [], { ...ON, PTDD_MUTATION_SCORE_MIN: '0' });
    assert.deepEqual(fx.gate('final.json').testQuality, { reason: 'kill not run: the final gate ran no mutation' });
    assert.match(r.out, /test-quality: kill not run/);
  });
});
