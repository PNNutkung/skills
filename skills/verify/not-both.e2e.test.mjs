// E2E (ADR 0054): a person repairs a plan item with users and alone from the message of `verify.mjs plan` alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cliIn } from './fixtures/cli.mjs';
import { SLUG, goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

// The command runs as a process, so the check that replaces the imported modules (Blank) does not reach it.
// NotBoth / happy
// allow: Blank NotBoth
test('should let a person repair the plan from the message alone when both keys are there', t => {
  const fx = makeRepo(t), cli = cliIn(fx.repo, fx.env), opened = cli('open', '--slug', SLUG), both = greet('AC1', { users: { check: 'true' } });
  const plan = item => { writeFileSync(join(opened.out.run, 'plan.json'), JSON.stringify(goodPlan([item]))); return cli('plan'); };
  const refused = plan(both);
  assert.deepEqual([refused.code, refused.out.errors], [1, ['AC1: give users or alone, not both: take out the one that does not fit']]);
  for (const key of ['users', 'alone']) {
    const r = plan({ ...both, [key]: undefined });
    assert.deepEqual([r.code, r.out.errors], [0, []], `without ${key}`);
  }
});
