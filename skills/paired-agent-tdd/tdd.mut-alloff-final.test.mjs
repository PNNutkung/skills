// Review fix (ADR 0011 "All flags off"): PTDD_MUTATION_SCORE_MIN=0 means final runs no mutation step, as on main; the default (100) still fails final on a survivor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_OFF_ENV, put } from './fixtures/test-fixture.mjs';
import { CALC, CALC_TEST, FOURTEEN, MUTATION_OFF_ENV, fourteenChecks, gateText, jsTest, mfx } from './fixtures/mutation.mjs';

const OFF = { ...ALL_OFF_ENV, ...MUTATION_OFF_ENV };
// f2 is untested but GREEN's sample (max 3) passed: the mutant of f2 survives only when final mutates every changed line
async function toFinal(t, env) {
  const fx = mfx(t, { env, plan: { mutation: { max: 3 } } });
  await fx.planOk();
  put(fx.repo, { [CALC_TEST]: jsTest(fourteenChecks(['f2'])) });
  assert.match((await fx.go('red', ['--group', 'a'])).out, /^RED a ok=true/);
  put(fx.repo, { [CALC]: FOURTEEN });
  const green = await fx.go('green', ['--group', 'a']);
  assert.match(green.out, /^GREEN a ok=true/, green.out);
  return fx;
}

test('should pass final with no mutation step when PTDD_MUTATION_SCORE_MIN is 0 and a changed line is untested', async t => {
  const fx = await toFinal(t, OFF);
  const final = await fx.go('final');
  assert.match(final.out, /^FINAL ok=true/m, final.out);
  assert.ok(!existsSync(join(fx.run, 'final.mutation.json')) && !gateText(fx, 'final.mutation.json'), 'no survivor list written');
});

test('should fail final on the f2 survivor when PTDD_MUTATION_SCORE_MIN is left at its default', async t => {
  const fx = await toFinal(t, Object.fromEntries(Object.entries(OFF).filter(([k]) => k !== 'PTDD_MUTATION_SCORE_MIN')));
  const final = await fx.go('final');
  assert.match(final.out, /^FINAL ok=false/m, final.out);
});
