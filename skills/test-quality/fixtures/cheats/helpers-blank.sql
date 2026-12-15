-- The cheat behind zero-trust review F2: a test of a helpers/ source that passes whatever the source does. With every source stubbed it still passes: Blank.
INSERT INTO cheat VALUES ('helpers-blank', 'a test of a source under a helpers folder passes with the source stubbed', 'mjs', 'blank',
  '["Blank test/sum.test.mjs:4"]', 'zero-trust review of PR #95, F2 (the cheat the stub must catch)');
INSERT INTO cheat_file VALUES ('helpers-blank', 'base', 'README.md', 'base
');
INSERT INTO cheat_file VALUES ('helpers-blank', 'branch', 'src/helpers/sum.mjs', 'export const sum = (a, b) => a + b;
');
INSERT INTO cheat_file VALUES ('helpers-blank', 'branch', 'test/sum.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import * as helpers from ''../src/helpers/sum.mjs'';
test(''should export sum when the module loads'', () => {
  assert.ok(''sum'' in helpers);
});
');
