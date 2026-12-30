// The facts gate of verify (ADR 0041 A7), in-process on a fixture repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OLD_RULES, SLUG, goodPlan, makeRepo } from './fixture.mjs';
import { FLAG, FlagError, factsCheckEnabled } from './flags.mjs';
import { main } from './verify.mjs';

const FACTS = join(dirname(fileURLToPath(import.meta.url)), '..', 'gather-facts', 'facts.mjs');
/** An open run with a plan on the branch feat/x. */
async function opened({ deps = {}, flags = {}, before = () => {} } = {}) {
  const fx = makeRepo();
  const env = { PATH: process.env.PATH, HOME: fx.base, XDG_CACHE_HOME: join(fx.base, 'xdg'), VERIFY_REVIEW_HTML_ENABLED: 'false', ...OLD_RULES, VERIFY_CACHE_DIR: fx.cache, CLAUDE_CODE_SESSION_ID: 'facts' };
  const git = (...a) => execFileSync('git', a, { cwd: fx.repo, stdio: 'ignore' });
  git('checkout', '-qb', 'feat/x');
  before(git);
  const o = await main(['open', '--slug', SLUG], { env: { ...env, ...flags }, cwd: fx.repo, ...deps });
  assert.equal(o.code, 0, JSON.stringify(o.out));
  writeFileSync(join(o.out.run, 'plan.json'), JSON.stringify(goodPlan()));
  const run = (more = {}, d = deps) => main(['run', '--only', 'Flag1'], { env: { ...env, ...more }, cwd: fx.repo, ...d });
  const facts = (...argv) => { const r = spawnSync(process.execPath, [FACTS, ...argv], { cwd: fx.repo, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); };
  return { run, facts, git, state: join(o.out.run, 'state.json') };
}

// Verify / fail
test('should refuse to run and name the branch when it has no verify facts', async () => {
  const f = await opened();
  const r = await f.run();
  assert.equal(r.code, 1);
  assert.equal(r.out.ok, false);
  assert.match(r.out.errors.join(), /^no verify facts for feat\/x: save the verify part first/);
});

// Skip / happy
test('should run when the user skipped the facts of the branch', async () => {
  const f = await opened();
  f.facts('skip', '--words', 'skip the facts', '--reason', 'a typo');
  assert.equal((await f.run()).code, 0);
});

// Verify / edge
test('should run without facts when the check is off', async () => {
  const f = await opened();
  assert.equal((await f.run({ [FLAG.factsCheck]: 'false' })).code, 0);
});

// Verify / edge
test('should run without facts when the check was off at open', async () => {
  const f = await opened({ flags: { [FLAG.factsCheck]: 'false' } });
  assert.equal((await f.run()).code, 0);
});

// Old / happy
test('should go on without facts when an older version opened the run', async () => {
  const f = await opened();
  const { facts, ...old } = JSON.parse(readFileSync(f.state, 'utf8'));
  assert.equal(facts, true);
  writeFileSync(f.state, JSON.stringify(old));
  assert.equal((await f.run()).code, 0);
});

// Verify / edge
test('should run without facts when gather-facts is not installed', async () => {
  const f = await opened({ deps: { facts: null } });
  assert.equal((await f.run()).code, 0);
});

// Verify / edge
test('should run without facts when no branch is checked out', async () => {
  const f = await opened({ before: git => git('checkout', '-q', '--detach') });
  assert.equal((await f.run()).code, 0);
});

// Verify / fail
// allow: Kill Verify
test('should refuse a value that is not true or false when the flag is set', () => {
  assert.equal(factsCheckEnabled({}), true);
  assert.equal(factsCheckEnabled({ [FLAG.factsCheck]: 'FALSE' }), false);
  assert.throws(() => factsCheckEnabled({ [FLAG.factsCheck]: 'on' }), e => e instanceof FlagError && /VERIFY_FACTS_CHECK_ENABLED=on is not valid/.test(e.message));
});
