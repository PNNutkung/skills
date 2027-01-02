// Integration (ADR 0054): the verify command on a fixture repo: one reason for many cases, the number that it carries, and a Cases section that is gone.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ENV, LINES, NOT_CHECKED, SETUP, WHY, closes, plan, putCases, shut, sign } from './fixtures/cases.mjs';
import { makeRepo } from './fixtures/realrun.mjs';

describe('one reason for many cases', { concurrency: true }, () => {
  // OneReason / fail
  test('should refuse a reason when it covers no open case', async t => {
    const fx = makeRepo(t, SETUP), error = 'cases: src/a.mjs:4-5 covers no open case: remove the entry';
    const r = await fx.verify(plan([LINES, { at: 'src/a.mjs:4-5', count: 1, why: 'nobody asks for these numbers' }]));
    assert.equal(r.code, 1);
    await fx.noneFound();
    await shut(fx, [error]);
  });

  // OneReason / happy
  test('should open close when one entry with the file covers each open case', async t => {
    const fx = makeRepo(t, SETUP);
    await fx.verify(plan([{ at: 'src/a.mjs', count: 3, why: WHY }], '6'));
    assert.match(fx.section('Cases:'), /^```\n3 cases, no real run: the shop never sends these numbers\n {2}src\/a\.mjs:2 "n === 1" true\n {2}src\/a\.mjs:3 "n === 2" true\n {2}src\/a\.mjs:4 "n > 0" false\n```/m);
    await fx.noneFound();
    await closes(fx);
  });

  // CaseCount / fail
  test('should name the old and the new number when a later commit adds a case to the file', async t => {
    const fx = makeRepo(t, SETUP), cases = [{ at: 'src/a.mjs', count: 2, why: WHY }];
    await fx.verify(plan(cases));
    await fx.noneFound();
    await closes(fx);
    fx.commit({ 'src/a.mjs': sign("  if (n === 3) return 'three';") }, 'one more case');
    await fx.open();
    fx.putPlan(plan(cases));
    const r = await fx.run();
    assert.equal(r.code, 1);
    assert.match(fx.section('Cases:'), /^result: fail$/m);
    await fx.noneFound();
    await shut(fx, [
      'cases: src/a.mjs says 2 cases and covers 3 now: read the new ones, then write "count": 3',
      ...[[2, 1], [3, 2], [4, 3]].map(([line, n]) => `src/a.mjs:${line} "n === ${n}" true: no real run and no reason`),
    ]);
  });
});

describe('a Cases section that is gone', { concurrency: true }, () => {
  const planned = async (t, more = {}) => {
    const fx = makeRepo(t, { ...SETUP, env: { ...ENV, ...more } });
    await fx.open();
    const p = await fx.plan(plan(more.VERIFY_CASES_CHECK_ENABLED ? undefined : [LINES]));
    assert.equal(p.code, 0, JSON.stringify(p.out));
    await fx.run();
    await fx.noneFound();
    return fx;
  };

  // NoCases / fail
  test('should keep close shut when the Cases section was taken out by hand', async t => {
    const fx = await planned(t);
    putCases(fx);
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / fail
  test('should keep close shut when the section was taken out and nobody gave the plan command', async t => {
    const fx = makeRepo(t, SETUP);
    await fx.verify(plan([LINES]));
    await fx.noneFound();
    putCases(fx);
    assert.deepEqual((await fx.status()).out.errors, [NOT_CHECKED]);
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / fail
  test('should keep close shut when the section was taken out and the run was opened again', async t => {
    const fx = await planned(t);
    putCases(fx);
    await fx.open();
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / fail
  test('should keep the next run shut when close failed on the missing section and the run was opened again', async t => {
    const fx = await planned(t);
    putCases(fx);
    await shut(fx, [NOT_CHECKED]); // close ends the run, also when it fails
    await fx.open();
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / fail
  test('should keep close shut when the section was taken out and another session opened the run', async t => {
    const fx = await planned(t);
    putCases(fx);
    fx.env.CLAUDE_CODE_SESSION_ID = 'another-session';
    await fx.open();
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / fail
  test('should keep close shut when the section was taken out and a later plan had the check off', async t => {
    const fx = await planned(t);
    putCases(fx);
    fx.env.VERIFY_CASES_CHECK_ENABLED = 'false';
    await fx.cli(['plan']);
    delete fx.env.VERIFY_CASES_CHECK_ENABLED;
    await shut(fx, [NOT_CHECKED]);
  });

  // NoCases / happy
  test('should open close again when a new run writes the section that was taken out', async t => {
    const fx = await planned(t);
    putCases(fx);
    await fx.run();
    await closes(fx);
  });

  // NoCases / edge
  test('should not ask for the section when the plan was made with the cases check off', async t => {
    const fx = await planned(t, { VERIFY_CASES_CHECK_ENABLED: 'false' });
    assert.doesNotMatch(fx.md(), /^## Cases:/m);
    const off = await fx.status();
    assert.deepEqual([off.code, off.out.errors ?? []], [0, []]);
    delete fx.env.VERIFY_CASES_CHECK_ENABLED;
    await closes(fx);
  });
});
