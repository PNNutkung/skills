// ADR 0046, the FINAL gate: the options it gives the engine in each mode, which test files a mutant meets, and what the report names.
// A second run: tdd.select.final-again.test.mjs. Run: node --test tdd.select.final.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { put } from './fixtures/test-fixture.mjs';
import { CALC } from './fixtures/mutation.mjs';
import { DIRECT_RUNNER, F_LINE, F_TEST, G_LINE, G_TEST, IMPORTS, SPLIT, TEXT_TEST, callsOnly, engineSpy, jsonGate, mutantRuns, pairsOf, pins, readsText, splitFx } from './fixtures/select.mjs';

const BOTH = { [F_TEST]: pins('f', 2), [G_TEST]: pins('g', 3) }, WEAK = { ...BOTH, [G_TEST]: callsOnly('g') };
const CORES = availableParallelism();
/** plan, then the tests and the source: the final gate needs no gate before it */
async function built(t, files, opts, src = SPLIT) {
  const fx = splitFx(t, Object.keys(files), opts);
  await fx.planOk();
  put(fx.repo, { ...files, [CALC]: src });
  return fx;
}
async function finalOf(fx, args = []) { const r = await fx.go('final', args); assert.equal(r.status, 0, r.err); return r; }
/** the options that final gives the engine under env */
async function given(t, env) {
  const fx = await built(t, { [F_TEST]: pins('f', 2) }, {}, 'export function f() {\n  return 2;\n}\n'), spy = engineSpy(fx);
  const r = fx.cli('final', [], { ...fx.env, ...spy.env, ...env });
  assert.match(r.out, /^FINAL ok=true/m, r.out + r.err);
  return spy.options();
}

describe('the options that final gives the engine', () => {
  // LastGate / happy
  it('should ask for coverage, the short hang limit and 1.5 runs for each core when no flag is set', async t => {
    const o = await given(t, {});
    assert.deepEqual([o.select, o.hangLimit, o.jobs, o.budget], ['coverage', 'baseline', Math.ceil(1.5 * CORES), 'none']);
  });

  // OldRule / happy
  it('should ask for the imports rule, the fixed limit and one run for each core when the mode is imports', async t => {
    const o = await given(t, IMPORTS); // a key that is not given has the engine's default: the rule of today
    assert.deepEqual([o.select ?? 'imports', o.hangLimit ?? 'fixed', o.jobs ?? CORES, o.timeout, o.budget], ['imports', 'fixed', CORES, 120, 'none']);
  });

  // Flags / edge
  it('should ask for coverage when only the flags of zero-trust-review say all', async t => {
    assert.equal((await given(t, { ZT_MUTATION_SELECT_MODE: 'all', ZT_MUTATION_ROUNDS_MAX: '1' })).select, 'coverage');
  });
});

describe('the test files that a mutant meets at final', () => {
  // PickAll / happy
  it('should run each mutant only against the test file that ran its line when the mode is coverage', async t => {
    const fx = await built(t, BOTH), r = await finalOf(fx);
    assert.match(r.out, /^FINAL ok=true/m, r.out);
    assert.deepEqual(pairsOf(mutantRuns(fx)), [`${F_TEST}:${F_LINE}`, `${G_TEST}:${G_LINE}`]);
  });

  // PickAll / fail
  it('should fail and name the survivor when no test file kills a mutant', async t => {
    const fx = await built(t, WEAK), r = await finalOf(fx);
    assert.match(r.out, /^FINAL ok=false/m);
    assert.deepEqual([...new Set(jsonGate(fx, 'final.json').mutation.survivors.map(s => s.line))], [G_LINE]);
  });

  // PickAll / edge
  it('should kill a survivor with a test file that never ran the line when the last check reaches it', async t => {
    const fx = await built(t, { ...WEAK, [TEXT_TEST]: readsText(SPLIT) }), r = await finalOf(fx);
    assert.match(r.out, /^FINAL ok=true/m, r.out);
    const pairs = pairsOf(mutantRuns(fx));
    assert.ok(pairs.includes(`${TEXT_TEST}:${G_LINE}`) && !pairs.includes(`${TEXT_TEST}:${F_LINE}`), pairs.join(' '));
  });
});

describe('the report of the final gate', () => {
  // LastGate / edge
  it('should name the mutant that hung and the test file with no coverage when both happen', async t => {
    const hangs = `// test_ac1_happy\nimport { f } from '../src/calc.mjs';\nif (f() !== 2) setInterval(() => {}, 1000);\n`;
    const silent = `// test_ac1_happy\nimport v8 from 'node:v8';\nimport { f } from '../src/calc.mjs';\nv8.stopCoverage();\nf();\n`;
    const fx = await built(t, { [F_TEST]: hangs, [G_TEST]: silent }, { plan: { timeout: 4 } }, 'export function f() {\n  return 2;\n}\n');
    fx.runner = DIRECT_RUNNER; // the stub runner has no time limit
    const r = await finalOf(fx);
    const hung = jsonGate(fx, 'final.mutation.json').mutants.filter(m => m.result === 'timeout');
    assert.ok(hung.length > 0);
    const lines = r.out.split('\n');
    assert.ok(lines.some(l => /hung|hang/i.test(l) && l.includes(hung[0].id)), r.out);
    assert.ok(lines.some(l => /no coverage/i.test(l) && l.includes(G_TEST) && !l.includes(F_TEST)), r.out);
  });

  // LastGate / edge
  it('should name 10 test files and count the others when more than 10 gave no coverage', async t => {
    const blind = Array.from({ length: 12 }, (_, i) => `tests/n${i}.test.mjs`), fx = await built(t, { [F_TEST]: pins('f', 2) }, {}, 'export function f() {\n  return 2;\n}\n');
    const r = fx.cli('final', [], { ...fx.env, ...engineSpy(fx, { noCoverage: blind }).env }), line = r.out.split('\n').find(l => /no coverage/i.test(l)) ?? '';
    assert.ok(line.includes(blind[9]) && !line.includes(blind[10]), r.out + r.err);
    assert.match(line, /12 test file\(s\).* and 2 more$/);
    assert.deepEqual(jsonGate(fx, 'final.json').mutation.noCoverage, blind);
  });
});
