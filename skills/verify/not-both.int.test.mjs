// Integration (ADR 0054): a plan item with users and alone, through `verify.mjs plan`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

const BOTH = 'AC1: give users or alone, not both: take out the one that does not fit';
const users = { check: 'true' };

// NotBoth / fail
test('should list the message of both keys next to the other errors when the plan is checked', async t => {
  const fx = makeRepo(t, { items: ['AC1', 'AC2'] });
  await fx.open();
  const r = await fx.plan(goodPlan([greet('AC1', { users }), greet('AC2', { alone: undefined })]));
  assert.equal(r.code, 1);
  assert.deepEqual(r.out.errors, [BOTH, 'AC2: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"']);
});
