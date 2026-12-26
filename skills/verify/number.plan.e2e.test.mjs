// Integration: verify.mjs plan and run with and without a numeric expect (ADR 0032): why, kinds, lint, perf and old plans.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KPI, KPI_WHY, kpi, opened, prints } from './number-fixture.mjs';

describe('plan and kinds with a number', () => {
  // Why / edge
  it('should show the why and the bounds in the plan output when verify.mjs plan runs', async () => {
    const s = await opened(['Kpi']);
    s.plan([kpi('Kpi', '55,800,000')]);
    const r = await s.cli(['plan']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.ok(r.out.plan[0].expectLine.endsWith(`in [50,000,000, 60,000,000]; why: ${KPI_WHY}`), r.out.plan[0].expectLine);
    assert.deepEqual(r.out.plan[0].number, KPI);
  });

  // Why / fail
  it('should refuse the plan when number has no why', async () => {
    const s = await opened(['Kpi']);
    s.plan([kpi('Kpi', '1', { number: { ...KPI, why: undefined } })]);
    const r = await s.cli(['plan']);
    assert.deepEqual(r.out.errors, ['Kpi: number.why is missing: say where the expected size comes from (one sentence)']);
  });

  // Kinds / fail
  it('should refuse number on an accepted entry when verify.mjs plan runs', async () => {
    const s = await opened(['Kpi']);
    writeFileSync(join(s.run, 'answers.md'), 'A1: I counted by hand\n');
    s.plan([{ id: 'Kpi', env: 'cloud', accepted: 'A1', missed: false, number: KPI }]);
    const r = await s.cli(['plan']);
    assert.deepEqual(r.out.errors, ['Kpi: number needs a run, remote or perf entry, not accept']);
  });

  // Lint / edge
  it('should refuse a number with min above max when verify.mjs plan runs', async () => {
    const s = await opened(['Kpi']);
    s.plan([kpi('Kpi', '1', { number: { ...KPI, min: 9, max: 1 } })]);
    assert.deepEqual((await s.cli(['plan'])).out.errors, ['Kpi: number.min 9 is above number.max 1']);
  });

  // Perf / edge
  it('should show the number range per side in a perf section when verify.mjs run runs a perf entry', async () => {
    const s = await opened(['Perf']);
    s.plan([{ ...kpi('Perf', '55,800,000'), perf: { target: 60, limiter: 'the printf call', matters: 'the KPI job waits for it' } }]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(s.sec('Perf'), /^number: runs 55,800,000\.\.55,800,000$/m);
    assert.match(s.sec('Perf'), /^runs: median \d+\.\d+ s/m);
  });
});

describe('a plan with no number', () => {
  const plain = { id: 'Kpi', env: 'cloud', run: prints('total: 646,418'), expect: 'total: 646,418' };

  // Compat / happy
  it('should write the same section lines as before when the plan has no number', async () => {
    const s = await opened(['Kpi']);
    s.plan([plain]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const [env, run, result, commit, ...rest] = s.sec('Kpi').split('\n').slice(2);
    assert.match(commit, /^commit: [0-9a-f]{40}/); // new with ADR 0044
    assert.deepEqual([env, run, result, rest[0]], ['env: cloud (local shell)', `run: ${plain.run}`, 'result: pass', 'expect: exit 0; text "total: 646,418"']);
    assert.equal(rest[1], '```');
  });

  // Compat / fail
  it('should fail with the same why as before when a plan with no number fails', async () => {
    const s = await opened(['Kpi']);
    s.plan([{ ...plain, expect: 'total: 55,800,000' }]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Kpi', why: ['output does not contain "total: 55,800,000"'] }]);
    assert.doesNotMatch(s.md(), /^(?:number|baseline): /m);
  });

  // Compat / edge
  it('should print the plan entry with the same keys as before when the plan has no number', async () => {
    const s = await opened(['Kpi']);
    s.plan([plain]);
    const r = await s.cli(['plan']);
    assert.deepEqual(Object.keys(JSON.parse(JSON.stringify(r.out.plan[0]))), ['id', 'env', 'kind', 'run', 'expectLine']);
  });
});
