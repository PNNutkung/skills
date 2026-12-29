// ADR 0046, the GREEN gate: which test files each mutant meets in each mode, and that an undecided mutant keeps the gate shut. The options it gives to mutate.mjs:
// tdd.select.green-options.test.mjs; its cache: tdd.select.green-cache.test.mjs. Run: node --test tdd.select.green.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CALC } from './fixtures/mutation.mjs';
import { F_LINE, F_TEST, G_LINE, G_TEST, IMPORTS, SPLIT, TEXT_TEST, callsOnly, cannedZt, jsonGate, mutantRuns, pairsOf, pins, readsText, ready, splitFx } from './fixtures/select.mjs';

const BOTH = { [F_TEST]: pins('f', 2), [G_TEST]: pins('g', 3) };
const green = (fx, args = [], env = {}) => fx.go('green', ['--group', 'a', ...args], env);

describe('the test files that a mutant meets at green', () => {
  // PickAll / happy
  it('should run each mutant only against the test file that ran its line when the mode is coverage', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST]), BOTH), r = await green(fx);
    assert.match(r.out, /^GREEN a ok=true/, r.out + r.err);
    assert.deepEqual(pairsOf(mutantRuns(fx)), [`${F_TEST}:${F_LINE}`, `${G_TEST}:${G_LINE}`]);
  });

  // PickAll / fail
  it('should stay shut and name the survivor when no test file kills a mutant', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST]), { ...BOTH, [G_TEST]: callsOnly('g') });
    const r = await green(fx), gate = jsonGate(fx, 'a.green.json');
    assert.equal(gate.ok, false);
    assert.deepEqual([...new Set(gate.mutation.survivors.map(s => s.line))], [G_LINE]);
    for (const s of gate.mutation.survivors.slice(0, 3)) assert.ok(r.out.includes(`survivor ${s.id} ${CALC}:${G_LINE}`), r.out);
  });

  // PickAll / edge
  it('should kill a survivor with a test file that never ran the line when the last check reaches it', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST, TEXT_TEST]), { [F_TEST]: pins('f', 2), [G_TEST]: callsOnly('g'), [TEXT_TEST]: readsText(SPLIT) }), r = await green(fx);
    assert.match(r.out, /^GREEN a ok=true/, r.out + r.err);
    const pairs = pairsOf(mutantRuns(fx));
    assert.ok(pairs.includes(`${TEXT_TEST}:${G_LINE}`), pairs.join(' '));
    assert.ok(!pairs.includes(`${TEXT_TEST}:${F_LINE}`), `a mutant that is killed already needs no last check: ${pairs.join(' ')}`);
  });

  // OldRule / happy
  it('should run a mutant against test files that never ran its line when the mode is imports', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST], { env: IMPORTS }), BOTH), r = await green(fx);
    assert.match(r.out, /^GREEN a ok=true/, r.out + r.err);
    const crossed = pairsOf(mutantRuns(fx)).filter(p => [`${F_TEST}:${G_LINE}`, `${G_TEST}:${F_LINE}`].includes(p));
    assert.ok(crossed.length > 0, 'each mutant meets the test files in one order, so one of the two lines meets the other test first');
  });

  // OldRule / fail
  it('should stay shut on a survivor when the mode is imports', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST], { env: IMPORTS }), { ...BOTH, [G_TEST]: callsOnly('g') });
    await green(fx);
    const gate = jsonGate(fx, 'a.green.json');
    assert.deepEqual([gate.ok, [...new Set(gate.mutation.survivors.map(s => s.line))]], [false, [G_LINE]]);
  });
});

describe('a mutant that green could not decide', () => {
  const open = { id: 'X-0000aaaa', file: CALC, line: G_LINE, op: 'const-inc', before: '  return 3;', after: '  return 4;', result: 'skipped', reason: 'survived 1 of 2 test files, then the time ended', tried: [G_TEST] };
  const dead = { ...open, id: 'X-0000bbbb', line: F_LINE, result: 'killed', by: F_TEST, reason: undefined };
  /** green with this mutation result: its gate file */
  async function judged(t, mutants) {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST]), BOTH);
    const zt = cannedZt(fx, { 'mutate.mjs': { out: { backend: 'stub', available: mutants.length, mutants, tests: { run: [F_TEST, G_TEST], notUsable: [] }, rounds: { used: 4, max: 4 }, score: {}, summary: 'canned' } } });
    const r = fx.cli('green', ['--group', 'a'], { ...fx.env, ...zt.env });
    assert.equal(r.status, 0, r.err);
    return jsonGate(fx, 'a.green.json');
  }

  // NotDecided / happy
  it('should open when every mutant is decided and killed', async t => {
    assert.equal((await judged(t, [dead])).ok, true);
  });

  // NotDecided / fail
  it('should stay shut and list no survivor when a mutant is skipped because the time ended', async t => {
    const gate = await judged(t, [dead, open]);
    assert.deepEqual([gate.ok, gate.mutation.survivors], [false, []]);
    assert.ok(gate.reasons.some(x => /not killed.*skipped/.test(x)), JSON.stringify(gate.reasons));
  });

  // NotDecided / edge
  it('should end and stay shut when the budget is 0 and no round can decide a mutant', async t => {
    const fx = await ready(splitFx(t, [F_TEST, G_TEST], { plan: { mutation: { budget: 0 } } }), BOTH);
    await green(fx);
    const gate = jsonGate(fx, 'a.green.json');
    assert.deepEqual([gate.ok, gate.mutation.survivors, gate.mutation.score.skipped], [false, [], gate.mutation.score.total]);
    assert.equal(mutantRuns(fx).length, 0);
  });
});
