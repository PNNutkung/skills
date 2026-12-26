// ADR 0046, end to end: plan, red, green and final through the real CLI and the built-in direct runner on a small repo, once with each PTDD_MUTATION_SELECT_MODE.
// Run: node --test tdd.select.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { put } from './fixtures/test-fixture.mjs';
import { CALC } from './fixtures/mutation.mjs';
import { DIRECT_RUNNER, F_TEST, G_LINE, G_TEST, MODE, SPLIT, callsOnly, jsonGate, pins, splitFx } from './fixtures/select.mjs';

/** the four commands, a survivor at green, then the stronger test: -> what both modes must agree on, and the saved mutation file */
function story(t, mode) {
  const fx = splitFx(t, [F_TEST, G_TEST]);
  fx.runner = DIRECT_RUNNER;
  const go = (cmd, args, want) => { const r = fx.cli(cmd, args, { ...fx.env, [MODE]: mode }); assert.equal(r.status, 0, `${mode} ${cmd}: ${r.err}`); if (want) assert.match(r.out, want, `${mode} ${cmd}: ${r.out}`); return r; };
  fx.run = JSON.parse(go('plan', ['--plan', join(fx.dir, 'plan.json'), '--skip-preflight']).out).runDir;
  put(fx.repo, { [F_TEST]: pins('f', 2), [G_TEST]: callsOnly('g') });
  go('red', ['--group', 'a'], /^RED a ok=true/);
  put(fx.repo, { [CALC]: SPLIT });
  go('green', ['--group', 'a'], /^GREEN a ok=false/);
  const survivors = jsonGate(fx, 'a.green.json').mutation.survivors.map(s => [s.id, s.line]).sort();
  put(fx.repo, { [G_TEST]: pins('g', 3) });
  go('green', ['--group', 'a', '--retest'], /^GREEN a ok=true/);
  go('final', [], /^FINAL ok=true/m);
  const saved = jsonGate(fx, 'final.mutation.json');
  return { survivors, verdicts: saved.mutants.map(m => [m.id, m.result]).sort(), keys: Object.keys(saved.testKeys ?? {}).sort() };
}

describe('plan, red, green and final through the CLI', () => {
  // PickAll / happy
  it('should find the same survivors and give the same verdicts when the mode is coverage or imports', t => {
    const coverage = story(t, 'coverage'), imports = story(t, 'imports');
    assert.ok(coverage.survivors.length > 0 && coverage.survivors.every(([, line]) => line === G_LINE), JSON.stringify(coverage.survivors));
    assert.deepEqual([coverage.survivors, coverage.verdicts], [imports.survivors, imports.verdicts]);
    assert.deepEqual([coverage.keys, imports.keys], [[F_TEST, G_TEST], []], 'only the coverage rule saves the keys of the test files');
  });
});
