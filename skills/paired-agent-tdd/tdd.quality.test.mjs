// ADR 0028 (test-quality guard) in the paired-agent-tdd gates: `plan` needs plan.cover while the check is on, each GREEN gate runs static, branch and blank
// on the group's tests, the final gate runs kill after its mutation run, and every finding closes the gate as a gap. tdd.mjs in-process on a tiny JavaScript
// group (fixtures/test-tdd-quality.mjs). The details of the GREEN gate are in tdd.quality.green.test.mjs.
//   node --test skills/paired-agent-tdd/tdd.quality.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, planned, put } from './fixtures/test-fixture.mjs';
import { CLEAN, ON, OPTS, PLAN, SIGN, SRC, TAUT, TEST, greenReady, head } from './fixtures/test-tdd-quality.mjs';

describe('the GREEN gate', () => {
  // Where / happy
  it('should run static, branch and blank and stay ok when the group tests are clean', async t => {
    const fx = await greenReady(t, CLEAN);
    const r = await fx.tdd('green', ['--group', 'a'], ON);
    assert.equal(r.status, 0, r.err);
    const g = fx.gate('a.green.json');
    assert.equal(g.ok, true, JSON.stringify(g.reasons));
    assert.deepEqual([g.testQuality.stages, g.testQuality.findings], [['static', 'branch', 'condition', 'blank'], []]);
    assert.match(r.out, /test-quality \(static, branch, condition, blank\): 0 finding\(s\); branches on changed lines 100%, min 100%/);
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
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings.map(f => f.check), ['Branch', 'Condition']);
    await fx.tdd('green', ['--group', 'a'], { ...ON, PTDD_BRANCH_COVERAGE_MIN: '0', PTDD_CONDITION_CHECK_ENABLED: 'false' });
    assert.deepEqual(fx.gate('a.green.json').testQuality.findings, []);
  });

  // CaseFlags / fail
  it('should keep only the condition finding when just the branch target is lowered', async t => {
    const fx = await greenReady(t, `${head}// AC1 / happy\ntest('should give 1 when n is above 0', () => { assert.equal(sign(5), 1); });\n`);
    await fx.tdd('green', ['--group', 'a'], { ...ON, PTDD_BRANCH_COVERAGE_MIN: '0' });
    const { testQuality } = fx.gate('a.green.json');
    assert.deepEqual([testQuality.stages, testQuality.findings.map(f => f.check)], [['static', 'branch', 'condition', 'blank'], ['Condition']]);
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
  // allow: Kill A31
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
