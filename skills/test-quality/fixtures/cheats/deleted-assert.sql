-- Zero-trust review F1 (high, fixed in 157a7c4): a branch that only deletes the assert of an existing test gave no changed line, so no stage read the test.
INSERT INTO cheat VALUES ('deleted-assert', 'the branch only deletes the one assert of an existing test', 'mjs', 'static',
  '["NoAssert test/sum.test.mjs:4"]', 'zero-trust review of PR #95, F1');
INSERT INTO cheat_file VALUES ('deleted-assert', 'base', 'src/sum.mjs', 'export const sum = (a, b) => a + b;
');
INSERT INTO cheat_file VALUES ('deleted-assert', 'base', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { sum } from ''../src/sum.mjs'';
test(''should add when two numbers'', () => {
  const r = sum(2, 3);
  assert.equal(r, 5);
});
');
INSERT INTO cheat_file VALUES ('deleted-assert', 'branch', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { sum } from ''../src/sum.mjs'';
test(''should add when two numbers'', () => {
  const r = sum(2, 3);
});
');
