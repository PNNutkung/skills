// ADR 0046, a second run of the FINAL gate: with coverage an old survivor runs only against new or changed test files; with imports all of it runs again, as before.
// Run: node --test tdd.select.final-again.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { put } from './fixtures/test-fixture.mjs';
import { CALC } from './fixtures/mutation.mjs';
import { F_TEST, G_LINE, G_TEST, IMPORTS, SPLIT, TEXT_TEST, callsOnly, jsonGate, mutantRuns, pairsOf, pins, splitFx } from './fixtures/select.mjs';

const H_TEST = 'tests/h.test.mjs';
const WEAK = { [F_TEST]: pins('f', 2), [G_TEST]: callsOnly('g') };
/** plan, then the tests and the source: the final gate needs no gate before it */
async function built(t, files, opts, src = SPLIT) {
  const fx = splitFx(t, Object.keys(files), opts);
  await fx.planOk();
  put(fx.repo, { ...files, [CALC]: src });
  return fx;
}
async function finalOf(fx, args = []) { const r = await fx.go('final', args); assert.equal(r.status, 0, r.err); return r; }
/** the runs of single mutants that one more `final --again` starts */
async function again(fx) { const before = mutantRuns(fx).length, r = await finalOf(fx, ['--again']); return { r, runs: mutantRuns(fx).slice(before) }; }

describe('a second final run', () => {
  // LastGate / happy
  it('should save the command, the keys of the test files and what each survivor passed when the mode is coverage', async t => {
    const fx = await built(t, WEAK);
    await finalOf(fx);
    const saved = jsonGate(fx, 'final.mutation.json'), survivors = saved.mutants.filter(m => m.result === 'survived');
    assert.equal(saved.cmd, 'node {file}');
    assert.deepEqual(Object.keys(saved.testKeys).sort(), [F_TEST, G_TEST]);
    assert.ok(survivors.length > 0);
    for (const m of survivors) assert.deepEqual(m.tried, [F_TEST, G_TEST]);
  });

  // LastGate / fail
  it('should start no mutant run and still fail when nothing changed since a survivor was found', async t => {
    const fx = await built(t, WEAK);
    await finalOf(fx);
    const { r, runs } = await again(fx);
    assert.match(r.out, /^FINAL ok=false/m, r.out);
    assert.deepEqual(runs, []);
  });

  // LastGate / edge
  it('should count the kept kills and the kept survivors apart when nothing changed', async t => {
    const fx = await built(t, { [F_TEST]: pins('f', 2), [G_TEST]: callsOnly('g'), [H_TEST]: pins('h', 4) }, {}, `${SPLIT}export function h() {\n  return 4;\n}\n`);
    await finalOf(fx);
    const { r } = await again(fx);
    assert.match(r.out, /; 4 kill\(s\) reused from the gates;/, r.out);
    assert.match(r.out, /^ +2 survivor\(s\) not run again/m, r.out);
  });

  // LastGate / edge
  it('should run an old survivor only against the changed test file and pass when that one kills it', async t => {
    const fx = await built(t, { ...WEAK, [TEXT_TEST]: callsOnly('g') });
    await finalOf(fx);
    put(fx.repo, { [G_TEST]: pins('g', 3) });
    const { r, runs } = await again(fx);
    assert.match(r.out, /^FINAL ok=true/m, r.out);
    assert.deepEqual(pairsOf(runs), [`${G_TEST}:${G_LINE}`]);
  });

  // OldRule / fail
  it('should run an old survivor against every test file again when the mode is imports', async t => {
    const fx = await built(t, WEAK, { env: IMPORTS });
    await finalOf(fx);
    const { r, runs } = await again(fx);
    assert.match(r.out, /^FINAL ok=false/m, r.out);
    assert.deepEqual(pairsOf(runs), [`${F_TEST}:${G_LINE}`, `${G_TEST}:${G_LINE}`]);
  });

  // OldRule / edge
  it('should keep the saved file of today when the mode is imports', async t => {
    const fx = await built(t, WEAK, { env: IMPORTS });
    await finalOf(fx);
    const saved = jsonGate(fx, 'final.mutation.json');
    assert.deepEqual(Object.keys(saved).sort(), ['blobs', 'kind', 'mutants', 'snapshot', 'testBlobs']);
    assert.equal(saved.mutants.some(m => 'tried' in m), false);
  });
});
