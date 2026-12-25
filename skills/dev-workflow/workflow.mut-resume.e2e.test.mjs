// E2E of ADR 0042: the real `workflow.mjs next` as a child process, stopped by SIGKILL in the middle of its mutation gate, or asked for a second time while it
// runs. The fixture test waits against the three mutants of one line until a file exists, so the gate always stands at 2 of 5 when the test looks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { ADD, AREA, SRC, SUB, WEAK, gateRun, holding, holdingAll, logSize, mutantRuns, mutationJson, realTemp } from './fixtures/gate.mjs';

const DEADLINE_MS = 18_000;
/** starts next and waits until `status` shows two finished mutants. -> { fx, gate, release, mutation } */
async function halfway(t) {
  const file = join(realTemp(t, 'dw-hold-'), 'release'), release = () => writeFileSync(file, '');
  const fx = await gateRun(t, { [WEAK]: holding(file) }), gate = fx.start();
  let ended = null, mutation;
  gate.ended.then(r => { ended = r; });
  for (const until = Date.now() + DEADLINE_MS; Date.now() < until && !ended; await delay(50)) {
    ({ mutation } = await fx.status());
    if (mutation?.done === 2) break;
  }
  if (mutation?.done !== 2) { release(); gate.p.kill('SIGKILL'); }
  assert.equal(mutation?.done, 2, `the gate never stood at 2 of 5: ${JSON.stringify({ mutation, ended })}`);
  return { fx, gate, release, mutation };
}
const survivorLines = m => m.survivors.map(s => s.split(' ')[1]).sort();

// Save / happy
test('should run no finished mutant again when next was killed and starts once more', async t => {
  const { fx, gate, release } = await halfway(t);
  gate.p.kill('SIGKILL');
  assert.equal((await gate.ended).signal, 'SIGKILL');
  const { mutation } = await fx.status();
  assert.deepEqual([mutation.running, mutation.done, mutation.total, survivorLines(mutation)], [false, 2, 5, [`${SRC}:${ADD}`, `${SRC}:${SUB}`]]);
  assert.equal(mutationJson(fx.run), null, 'the first gate wrote no result');
  for (const until = Date.now() + DEADLINE_MS; mutantRuns(fx.log).length < 5 && Date.now() < until;) await delay(20); // the held tests of the killed gate have logged their start
  release();

  const from = logSize(fx.log), second = await fx.start().ended;
  assert.equal(second.code, 1, second.stderr);
  const ran = mutantRuns(fx.log, { from });
  assert.deepEqual(ran.map(r => Object.keys(r.lines)), [[String(AREA)], [String(AREA)], [String(AREA)]], 'only the three mutants that had no verdict');
  const m = mutationJson(fx.run);
  assert.deepEqual(m.mutants.map(x => [x.line, x.result, x.reused === true]), [[ADD, 'survived', true], [SUB, 'survived', true], [AREA, 'survived', false], [AREA, 'survived', false], [AREA, 'survived', false]]);
  assert.deepEqual(fx.gateFiles(), []);
});

// Lock / happy
test('should refuse a second next and finish the first when both are started for one run', async t => {
  const { fx, gate, release, mutation } = await halfway(t);
  assert.deepEqual([mutation.running, mutation.total], [true, 5]);
  const runs = logSize(fx.log), second = await fx.start().ended;
  release();
  assert.equal(second.code, 1);
  assert.equal(second.out.errors.length, 1);
  assert.match(second.out.errors[0], new RegExp(`^the mutation gate of demo is already running \\(pid ${gate.p.pid}, started \\d{4}-\\d\\d-\\d\\dT[\\d:.]+Z, 2 of 5 done\\)$`));
  assert.ok(logSize(fx.log) <= runs + 3, 'the second one started no test: at most the three held ones of the first were still to start');
  const first = await gate.ended;
  assert.equal(first.code, 1, first.stderr);
  assert.equal(mutationJson(fx.run).mutants.length, 5);
  assert.deepEqual(fx.gateFiles(), []);
});

// Save / fail
for (const sig of ['SIGTERM', 'SIGINT']) test(`should save no verdict of a test that the stop ended when next gets ${sig}`, async t => {
  const { fx, gate, release } = await halfway(t);
  gate.p.kill(sig);
  assert.equal((await gate.ended).signal, sig);
  const { mutation, step } = await fx.status();
  assert.deepEqual([step, mutation.running, mutation.done, survivorLines(mutation)], ['review', false, 2, [`${SRC}:${ADD}`, `${SRC}:${SUB}`]]);
  assert.equal(mutationJson(fx.run), null);
  release();
  const from = logSize(fx.log), second = await fx.start().ended;
  assert.equal(second.code, 1, second.stderr);
  assert.equal(mutantRuns(fx.log, { from }).length, 3, 'the three stopped mutants run again');
  assert.deepEqual(mutationJson(fx.run).mutants.map(m => m.result), Array(5).fill('survived'));
});

// Save / fail
test('should keep the gate shut when a signal stops next before the first verdict', async t => {
  const fx = await gateRun(t, { [WEAK]: holdingAll }), gate = fx.start(), runs = () => mutantRuns(fx.log).length;
  for (const until = Date.now() + DEADLINE_MS; !runs() && Date.now() < until;) await delay(20);
  assert.ok(runs(), 'a test runs against a mutant');
  gate.p.kill('SIGTERM');
  await gate.ended;
  const { mutation, step } = await fx.status();
  assert.deepEqual([step, mutation.done, mutationJson(fx.run)], ['review', 0, null]);
});
