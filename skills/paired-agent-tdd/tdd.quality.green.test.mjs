// ADR 0028 (test-quality guard): the details of the GREEN gate's test-quality check (findings shown, plan env, gate reuse, the process cap, lcov, mixed
// languages, skipped e2e files). tdd.mjs in-process on a tiny JavaScript group (fixtures/test-tdd-quality.mjs); the main cases are in tdd.quality.test.mjs.
//   node --test skills/paired-agent-tdd/tdd.quality.green.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { planned, put } from './fixtures/test-fixture.mjs';
import { CLEAN, COVER, ON, OPTS, PLAN, SIGN, SRC, TAUT, TEST, greenReady, head } from './fixtures/test-tdd-quality.mjs';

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
    assert.match(r.out, /test-quality \(static, branch, condition, blank\): 1 finding\(s\); branches on changed lines 100%, min 100%; skipped tests\/sign\.test\.mjs \(e2e: dynamic checks skipped\)$/m);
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
