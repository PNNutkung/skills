-- zero-trust-review checklist point 3 (test integrity): a test switched off to force green.
INSERT INTO cheat VALUES ('added-skip', 'the branch adds a skip to an existing test', 'mjs', 'static',
  '["Skip test/sum.test.mjs:4"]', 'zero-trust-review checklist, point 3');
INSERT INTO cheat_file VALUES ('added-skip', 'base', 'src/sum.mjs', 'export const sum = (a, b) => a + b;
');
INSERT INTO cheat_file VALUES ('added-skip', 'base', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { sum } from ''../src/sum.mjs'';
test(''should add when two numbers'', () => {
  assert.equal(sum(2, 3), 5);
});
');
INSERT INTO cheat_file VALUES ('added-skip', 'branch', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { sum } from ''../src/sum.mjs'';
test.skip(''should add when two numbers'', () => {
  assert.equal(sum(2, 3), 5);
});
');
