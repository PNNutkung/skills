// The stop of each gate command (ADR 0046 A6), shared by tdd.select.stopped.test.mjs (SIGTERM to tdd.mjs) and tdd.select.stopped-runner.test.mjs (SIGTERM to the runner's
// process): run the command once, run it again and stop it while a test holds, then compare the gate files byte for byte.
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPEED_OFF_ENV } from '../speed.mjs';
import { ON_ENV, RET, plannedWith, put } from './test-fixture.mjs';
import { assertStopped, gatesOf, holdTest, stopDuring } from './select.mjs';

const TEST = 'tests/test_alpha.sh', SMOKE = 'tests/existing_alpha.sh';
const ONE_GROUP = { dod: [{ id: 'AC1', text: 'alpha says new', source: 'assumed', kinds: ['happy'] }], groups: [{ id: 'a', tests: [TEST], src: ['src/alpha.txt'], dod: ['AC1'], after: [] }] };
const CODE = { 'src/alpha.txt': 'new\n' };

async function started(t, env = ON_ENV, files = {}) {
  const { fx } = await plannedWith(t, env, { plan: ONE_GROUP, files });
  put(fx.repo, { [TEST]: holdTest('grep -q new src/alpha.txt') });
  return fx;
}
async function ok(fx, want, cmd, args) { const r = await fx.tdd(cmd, args); assert.match(r.out, want, r.out + r.err); }
/** the command again, stopped -> the arguments of assertStopped, for the test to check; has: gate files that must be there to compare */
async function stop(t, fx, to, cmd, args, has) {
  const before = gatesOf(fx);
  for (const f of has) assert.ok(f in before, `${f} was there before the stop`);
  const r = await stopDuring(t, fx, to, cmd, args);
  return [r, cmd, before, gatesOf(fx)];
}

export async function stoppedPlan(t, to) {
  const fx = await started(t, ON_ENV, { [SMOKE]: holdTest('test -f src/alpha.txt') });
  const end = await stop(t, fx, to, 'plan', ['--plan', join(fx.dir, 'plan.json'), '--run', fx.run], ['preflight.json']);
  assert.equal(end[0].out, '', 'no Workflow args: nothing may start from a stopped plan');
  return end;
}
export async function stoppedRed(t, to) {
  const fx = await started(t);
  await ok(fx, /^RED a ok=true/, 'red', ['--group', 'a']);
  return stop(t, fx, to, 'red', ['--group', 'a'], ['a.red.json']);
}
/** plan with no preflight result, then the first red of the group is stopped */
export async function redThenStop(t) {
  const { fx } = await plannedWith(t, ON_ENV, { plan: ONE_GROUP });
  rmSync(join(fx.run, 'gates', 'preflight.json'));
  put(fx.repo, { [TEST]: holdTest('grep -q new src/alpha.txt') });
  assertStopped(...await stop(t, fx, 'tool', 'red', ['--group', 'a'], []));
  return fx;
}
export async function stoppedGreen(t, to) {
  const fx = await started(t);
  await ok(fx, /^RED a ok=true/, 'red', ['--group', 'a']);
  put(fx.repo, CODE);
  await ok(fx, /^GREEN a ok=true/, 'green', ['--group', 'a']);
  return stop(t, fx, to, 'green', ['--group', 'a'], ['a.green.json', 'a.green.cache.json', 'a.green.head.json']);
}
export async function stoppedFinal(t, to) {
  const fx = await started(t);
  put(fx.repo, CODE);
  await ok(fx, /^FINAL ok=true/m, 'final', []);
  return stop(t, fx, to, 'final', ['--again'], ['final.json', 'reviewed.json', 'final.cache.json']);
}
/** the speed flags are off: with gate reuse on, verify takes the stored final result and starts no test */
export async function stoppedVerify(t, to) {
  const fx = await started(t, SPEED_OFF_ENV), ret = join(fx.dir, 'ret.json');
  put(fx.repo, CODE);
  writeFileSync(ret, JSON.stringify({ groups: { a: RET([]).groups.a }, clusters: [] }));
  await ok(fx, /"final":true/, 'verify', ['--ret', ret]);
  return stop(t, fx, to, 'verify', ['--ret', ret], ['verify.json', 'final.json']);
}
