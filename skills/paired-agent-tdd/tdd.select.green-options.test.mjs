// ADR 0046, the GREEN gate: which --select and --rounds it gives to mutate.mjs, and where the first run of the mutants comes from in each mode.
// Run: node --test tdd.select.green-options.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ON_ENV } from './fixtures/test-fixture.mjs';
import { F_TEST, IMPORTS, MODE, ROUNDS, cannedZt, jsonGate, optionOf, pins, ready, splitFx } from './fixtures/select.mjs';

const green = (fx, args = [], env = {}) => fx.go('green', ['--group', 'a', ...args], env);
/** what green gives mutate.mjs under env: { select, rounds } */
async function given(t, env) {
  const fx = await ready(splitFx(t, [F_TEST]), { [F_TEST]: pins('f', 2) });
  const zt = cannedZt(fx, { 'mutate.mjs': { out: { backend: 'stub', available: 0, mutants: [], reason: 'canned' } } });
  const r = fx.cli('green', ['--group', 'a'], { ...fx.env, ...zt.env, ...env });
  assert.equal(r.status, 0, r.err);
  const argv = zt.argv('mutate.mjs');
  return { select: optionOf(argv, '--select'), rounds: optionOf(argv, '--rounds') };
}

describe('the options that green gives to mutate.mjs', () => {
  // Rounds / happy
  it('should pass --select coverage and --rounds 4 when no flag is set', async t => {
    assert.deepEqual(await given(t, {}), { select: 'coverage', rounds: '4' });
  });

  // Rounds / happy
  it('should pass its own number of rounds when PTDD_MUTATION_ROUNDS_MAX is set', async t => {
    assert.deepEqual(await given(t, { [ROUNDS]: '7' }), { select: 'coverage', rounds: '7' });
  });

  // OldRule / edge
  it('should pass --select all and one round when the mode is imports and the rounds flag says more', async t => {
    assert.deepEqual(await given(t, { ...IMPORTS, [ROUNDS]: '7' }), { select: 'all', rounds: '1' });
  });

  // Flags / edge
  it('should pass its own select and rounds when the flags of zero-trust-review say something else', async t => {
    assert.deepEqual(await given(t, { ZT_MUTATION_SELECT_MODE: 'all', ZT_MUTATION_ROUNDS_MAX: '9' }), { select: 'coverage', rounds: '4' });
  });
});

describe('the head run of the last green', () => {
  // OldRule / edge
  it('should reuse the head run of the last green in imports and say why not in coverage when gate reuse is on', async t => {
    const baselines = {};
    for (const mode of ['imports', 'coverage']) {
      const env = { ...ON_ENV, [MODE]: mode }, fx = await ready(splitFx(t, [F_TEST], { env }), { [F_TEST]: pins('f', 2) }, 'export function f() {\n  return 2;\n}\n');
      await green(fx);
      assert.match((await green(fx)).out, /^GREEN a ok=true/);
      baselines[mode] = jsonGate(fx, 'a.green.json').mutation.baseline;
    }
    assert.deepEqual(baselines.imports, { reused: true });
    assert.equal(baselines.coverage.reused, false);
    assert.match(baselines.coverage.reason, /coverage/, 'the saved run holds no coverage');
  });
});
