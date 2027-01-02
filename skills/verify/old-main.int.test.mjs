// Integration (ADR 0054): what verify compares with when origin/HEAD is missing and the local main is old.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkBug } from './bugs.mjs';
import { MY_CASES, casesIn, oldMain } from './fixtures/old-main.mjs';
import { goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';
import { baseRef } from './perfrun.mjs';
import { tagMap } from './tagmap.mjs';

const NO_PROFILE = { VERIFY_PROFILE_ENABLED: 'false' }, NO_CASES = { VERIFY_CASES_CHECK_ENABLED: 'false' };
const NO_BRANCH = 'no default branch on origin or in this clone to take the merge base with';

describe('an old local main', { concurrency: true }, () => {
  // OldMain / happy
  test('should take the merge base with origin/main when the local main is old', t => {
    const fx = oldMain(t);
    assert.equal(fx.git('for-each-ref', '--format=%(refname)', 'refs/remotes'), 'refs/remotes/origin/main');
    assert.notEqual(fx.oldSha, fx.othersSha);
    assert.equal(baseRef(fx.repo, {}), fx.othersSha);
    assert.equal(baseRef(fx.repo, { base: fx.oldSha }), fx.oldSha, 'a base in the plan still wins');
  });

  // OldMain / edge
  test('should take the merge base with origin/main when a tag has the same short name', t => {
    const fx = oldMain(t);
    fx.git('tag', 'origin/main', 'HEAD');
    assert.equal(baseRef(fx.repo, {}), fx.othersSha);
  });

  // OldMain / happy
  test('should list only the cases of the branch when the local main is old', async t => {
    const fx = oldMain(t, { env: NO_PROFILE });
    await fx.verify(goodPlan());
    assert.deepEqual(casesIn(fx.section('Cases:')), MY_CASES);
  });

  // OldMain / happy
  test('should compare the profile with the merge base of origin/main when the local main is old', async t => {
    const fx = oldMain(t, { env: NO_CASES }), log = join(fx.base, 'which.log');
    const r = await fx.verify(goodPlan([greet('AC1', { run: `node which.mjs '${log}'` })]));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^profile: time \d+ ms -> \d+ ms /m);
    assert.deepEqual([...new Set(readFileSync(log, 'utf8').trim().split('\n'))].sort(), ['mine', 'others']);
  });

  // OldMain / fail
  test('should credit no test of other people when the local main is old and the command names no file', t => {
    const fx = oldMain(t), { titles, warnings } = tagMap({ run: 'node --test', repo: fx.repo, ids: ['AC1'] });
    assert.deepEqual([[...titles].map(([id, set]) => [id, [...set]]), warnings], [[['AC1', ['should be mine']]], []]);
  });

  // OldMain / fail
  test('should refuse the test of a bug when other people added it and the local main is old', async t => {
    const fx = oldMain(t), mine = { file: 'test/mine.test.mjs', name: 'should be mine' };
    const r = await checkBug({ id: 'AC1', where: 'backend', tests: { unit: { file: 'test/others.test.mjs', name: 'should be of others' }, integration: mine, e2e: mine } },
      { repo: fx.repo, runDir: join(fx.base, 'run'), failedAt: fx.othersSha, testCmd: 'node --test {file}', env: fx.env, timeoutSec: 20 });
    assert.deepEqual(r, { errors: ['AC1: test/others.test.mjs is not added or changed on this branch: the unit test of a bug is new'], lines: [] });
  });

  // OldMain / fail
  test('should take the merge base with origin/main when origin/HEAD points to a branch that is gone', t => {
    const fx = oldMain(t);
    fx.git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/gone');
    assert.equal(baseRef(fx.repo, {}), fx.othersSha);
  });

  // OldMain / edge
  test('should take the merge base with the local branch when the repo has no remote', t => {
    const fx = makeRepo(t), fork = fx.git('rev-parse', 'main');
    assert.equal(baseRef(fx.repo, {}), fork);
    fx.git('branch', '-m', 'main', 'develop');
    assert.equal(baseRef(fx.repo, {}), fork);
  });

  // OldMain / edge
  test('should say that there is no default branch when neither origin nor the clone has one', async t => {
    const fx = makeRepo(t, { env: NO_CASES });
    fx.git('branch', '-m', 'main', 'release');
    assert.throws(() => baseRef(fx.repo, {}), { message: `perf base: ${NO_BRANCH}: set perf.base` });
    await fx.verify(goodPlan());
    assert.equal(fx.section('AC1').split('\n').find(l => l.startsWith('before:')), `before: none (${NO_BRANCH})`);
  });

  // OldMain / fail
  test('should name the default branch when it has no commit in common with HEAD', t => {
    const fx = oldMain(t);
    fx.git('checkout', '-q', '--orphan', 'alone');
    fx.git('commit', '-q', '-m', 'another start');
    assert.throws(() => baseRef(fx.repo, {}), { message: /^perf base: git merge-base HEAD origin\/main failed: / });
  });
});
