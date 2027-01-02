// E2E (ADR 0054): `verify.mjs find --bug` as a process says why a test of the bug is red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cliIn } from './fixtures/cli.mjs';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';

const sum = body => ({ 'total.mjs': `export const total = rows => ${body};\n` });
const source = (name, want) => `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from './total.mjs';\ntest('${name}', () => assert.equal(total([2, 3]), ${want}));\n`;

// RedReason / happy
test('should show why the test is red when a person gives the verdict of a bug', async t => {
  const fx = makeRepo(t, { env: { VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false' }, files: { ...sum('0'), 'sum.mjs': "import { total } from './total.mjs';\nconsole.log('total ' + total([2, 3]));\n" }, branch: sum('rows.length') });
  const good = { file: 'good.test.mjs', name: 'should add the rows' }, red = { file: 'red.test.mjs', name: 'should stay red' };
  const plan = goodPlan([greet('AC1', { run: 'node sum.mjs', expect: 'total 5' })], { testCmd: 'node --test --test-reporter=tap {file}', bugs: [{ id: 'AC1', where: 'backend', tests: { unit: red, integration: good, e2e: good } }] });
  const first = await fx.verify(plan);
  assert.deepEqual(first.out.failed.map(f => f.id), ['AC1'], JSON.stringify(first.out));
  await fx.close();
  fx.commit({ ...sum('rows.reduce((a, b) => a + b, 0)'), [good.file]: source(good.name, 5), [red.file]: source(red.name, 6) }, 'fix');
  const second = await fx.verify(plan);
  assert.deepEqual(second.out.passed, ['AC1'], JSON.stringify(second.out));
  const r = cliIn(fx.repo, fx.env)('find', '--id', 'AC1', '--bug', 'it counted the rows');
  assert.deepEqual([r.code, r.out.errors], [1, ['AC1: red.test.mjs does not pass now: Expected values to be strictly equal: 5 !== 6']]);
});
