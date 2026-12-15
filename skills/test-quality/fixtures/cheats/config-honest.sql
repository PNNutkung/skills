-- Zero-trust review F2 (high, fixed in ab5249e): the blank run left every source with config in its file name unstubbed (src/loadConfig.mjs), so an honest
-- test of one got a Blank finding. An honest test must give none.
INSERT INTO cheat VALUES ('config-honest', 'an honest test checks a source with config in its file name', 'mjs', 'blank',
  '[]', 'zero-trust review of PR #95, F2');
INSERT INTO cheat_file VALUES ('config-honest', 'base', 'README.md', 'base
');
INSERT INTO cheat_file VALUES ('config-honest', 'branch', 'src/loadConfig.mjs', 'export const port = cfg => cfg.port;
');
INSERT INTO cheat_file VALUES ('config-honest', 'branch', 'test/config.test.mjs', 'import { test } from ''node:test'';
import assert from ''node:assert/strict'';
import { port } from ''../src/loadConfig.mjs'';
test(''should read the port when the config sets one'', () => {
  assert.equal(port({ port: 8 }), 8);
});
');
