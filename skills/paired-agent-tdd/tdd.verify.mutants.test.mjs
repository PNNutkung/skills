// What `tdd.mjs verify` prints about mutants (ADR 0053). The case with mutants is in e2e.test.mjs. Run: node --test tdd.verify.mutants.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BETA_ROW, RET, built, verify } from './fixtures/test-fixture.mjs';

// SameGood / edge
test('should print no mutants in verify when the final gate counted none', async t => {
  const v = await verify(await built(t), RET(BETA_ROW));
  assert.equal('mutants' in v, false, JSON.stringify(v.mutants));
  assert.ok('dod' in v && 'final' in v);
});
