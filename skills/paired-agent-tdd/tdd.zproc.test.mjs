// Offline check of ZT_TEST_PROCESS_MAX at the gates (zproc): a sh runner counts the test commands that run at once. tdd.mjs runs in-process through the shared fixture (test-fixture.mjs). Run: node --test tdd.zproc.test.mjs
// No fixed sleeps (#38): the runner holds each command until the state a check needs is there. Unset: the commands wait for release, which the test writes once
// waitFor sees the overlap it checks. Capped: each command waits until the cap is full or 50 ms at most, and stays live 50 ms after it ends, so a command the
// gate starts past the cap meets the others and shows in the count (review of PR #60: with coverage left out of the shares, this test now fails 5 of 5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { put, ON_ENV, plannedWith, peakRunner, CALC, calcTest } from './fixtures/test-fixture.mjs';

/** polls check() every 10 ms until it returns a truthy value (returned) or timeoutMs passes: then it throws, naming what it waited for */
async function waitFor(check, { timeoutMs = 20000, what = String(check) } = {}) {
  for (const end = Date.now() + timeoutMs; ;) {
    const v = check();
    if (v) return v;
    if (Date.now() > end) throw new Error(`waitFor: still waiting after ${timeoutMs} ms for ${what}`);
    await new Promise(r => setTimeout(r, 10));
  }
}

test('should fail naming what it waited for when the state never comes', async () => {
  await assert.rejects(waitFor(() => false, { timeoutMs: 30, what: '2 test commands at once' }), /still waiting after 30 ms for 2 test commands at once/);
  assert.equal(await waitFor(() => 7, { timeoutMs: 30 }), 7);
});

test('zproc: ZT_TEST_PROCESS_MAX caps the test commands ONE gate runs at once (red; green with its test probe, mutation probe and coverage; reflake; final); unset runs as before', { timeout: 240000 }, async t => {
  const { fx } = await plannedWith(t, { ...ON_ENV, ZT_TEST_PROCESS_MAX: '' }, { plan: CALC });
  const stub = peakRunner(fx);
  put(fx.repo, { 'tests/test_calc.sh': calcTest('test_ac1_happy', 'f', 2), 'tests/test_calc2.sh': calcTest('test_ac1_happy_g', 'g', 3) });
  const gate = async (cmd, env) => { const r = await fx.tdd(cmd[0], cmd.slice(1), env); assert.equal(r.status, 0, r.err); return { peak: stub.peak(), out: r.out }; };
  // unset: hold every command until `need` run at once (or the gate ended without it: the check below then fails), then release them
  const overlapOf = async (cmd, need) => {
    stub.hold(1e9, 6000);
    let done = false;
    const run = gate(cmd, {}).finally(() => { done = true; });
    try { await waitFor(() => done || stub.peak() >= need, { what: `${need} test commands at once in ${cmd.join(' ')}` }); } finally { stub.release(); }
    return run;
  };
  // capped at max: a command waits until max are live (the cap is full) or 5 polls, so a command the gate starts past the cap shows in the count
  const peakOf = (cmd, env, max) => { stub.hold(max, 5); return gate(cmd, env); };
  assert.ok((await overlapOf(['red', '--group', 'a'], 2)).peak >= 2, 'unset: red runs its files together');
  put(fx.repo, { 'src/calc.mjs': 'export const f = () => 1 + 1;\nexport const g = () => 1 + 2;\n' });
  const free = await overlapOf(['green', '--group', 'a'], 4);
  assert.match(free.out, /^GREEN a ok=true/, free.out);
  assert.ok(free.peak > 3, `unset: the probes and coverage overlap (peak ${free.peak})`);
  for (const max of [1, 2, 3, 5]) {
    const env = { ZT_TEST_PROCESS_MAX: String(max) };
    for (const cmd of [['red', '--group', 'a'], ['green', '--group', 'a'], ['green', '--group', 'a', '--reuse'], ['final', '--again']]) {
      const { peak, out } = await peakOf(cmd, env, max);
      assert.ok(peak >= 1 && peak <= max, `${cmd.join(' ')} with ZT_TEST_PROCESS_MAX=${max}: peak ${peak}`);
      if (cmd[0] === 'green') assert.match(out, /^GREEN a ok=true/, `${cmd.join(' ')} ${max}: ${out}`);
    }
  }
});
