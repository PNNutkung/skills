-- Zero-trust review F2 (high, fixed in ab5249e): the blank run left every source under a helpers/ folder unstubbed, so an honest test of one still passed
-- with "every source stubbed" and got a Blank finding. An honest test must give none.
INSERT INTO cheat VALUES ('helpers-honest', 'an honest test checks a source under a helpers folder', 'mjs', 'blank',
  '[]', 'zero-trust review of PR #95, F2');
INSERT INTO cheat_file VALUES ('helpers-honest', 'base', 'README.md', 'base
');
INSERT INTO cheat_file VALUES ('helpers-honest', 'branch', 'src/helpers/sum.mjs', 'export const sum = (a, b) => a + b;
');
INSERT INTO cheat_file VALUES ('helpers-honest', 'branch', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { sum } from ''../src/helpers/sum.mjs'';
test(''should add when two numbers'', () => {
  assert.equal(sum(2, 3), 5);
});
');
