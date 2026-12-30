// Integration (ADR 0052): the Tests section from the CI jobs, runs that an older version opened, and the four flags.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OLD_RULES } from './fixture.mjs';
import { goodPlan, greet, job, makeRepo } from './fixtures/realrun.mjs';

const RUNNER = 'node --test tool.test.mjs';
const CI_ITEM = { id: 'AC2', env: 'cloud', ci: 'node 24' };
const PROFILE_OFF = { VERIFY_PROFILE_ENABLED: 'false' };

// the suites run side by side too, to keep the file fast
const all = [];
const group = (name, fn) => all.push([name, fn]);

group('the Tests section', () => {
  const OPEN = 'Tests: node 24: in_progress';

  // Tests / fail
  test('should pass the items but exit 1 and name the job when a CI job is not done', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh.jobs = [job('lint'), job('node 24', 'in_progress')];
    const r = await fx.verify(goodPlan());
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.passed, ['AC1']);
    assert.ok(r.out.open.includes(OPEN), JSON.stringify(r.out.open));
    assert.match(fx.section('Tests:'), /^lint: success\nnode 24: in_progress$/m);
    assert.deepEqual(fx.gh.calls[0], ['api', `repos/{owner}/{repo}/commits/${fx.git('rev-parse', 'HEAD')}/check-runs?per_page=100&page=1`]);
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 1);
    assert.ok(status.out.errors.includes(OPEN), JSON.stringify(status.out.errors));
  });

  // Tests / happy
  test('should read the jobs again on status and pass when the job is now done', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh.jobs = [job('node 24', 'in_progress')];
    await fx.verify(goodPlan());
    await fx.noneFound();
    fx.gh.jobs = [job('node 24', 'success'), job('docs', 'skipped'), job('note', 'neutral')];
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
    assert.match(fx.section('Tests:'), /^result: pass$/m);
    assert.match(fx.section('Tests:'), /^node 24: success\ndocs: skipped\nnote: neutral$/m);
  });

  // Tests / edge
  test('should exit 1 on close and name the job when a CI job failed', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh.jobs = [job('node 24', 'failure')];
    await fx.verify(goodPlan());
    await fx.noneFound();
    const closed = await fx.close();
    assert.equal(closed.code, 1);
    assert.ok(closed.out.errors.includes('Tests: node 24: failure'), JSON.stringify(closed.out.errors));
  });

  // Inside / happy
  test('should write the inside sentence into the section when a CI item gives one', async t => {
    const fx = makeRepo(t, { items: ['AC1', 'AC2'], env: PROFILE_OFF });
    const inside = 'random input into a parser; no user types it';
    const r = await fx.verify(goodPlan([greet(), { ...CI_ITEM, inside }]));
    assert.deepEqual([...r.out.passed].sort(), ['AC1', 'AC2'], JSON.stringify(r.out));
    assert.ok(fx.section('AC2').includes(inside), fx.section('AC2'));
  });

  // Tests / happy
  test('should read the commit statuses when the repository uses GitLab CI', async t => {
    const fx = makeRepo(t, { ci: 'gitlab', env: PROFILE_OFF });
    fx.gh.statuses = [{ name: 'unit', status: 'success', target_url: 'https://x/1' }, { name: 'e2e', status: 'running', target_url: 'https://x/2' }];
    const r = await fx.verify(goodPlan());
    assert.equal(r.code, 1);
    assert.ok(r.out.open.includes('Tests: e2e: running'), JSON.stringify(r.out.open));
    assert.match(fx.section('Tests:'), /^unit: success\ne2e: running$/m);
    const sha = fx.git('rev-parse', 'HEAD');
    assert.deepEqual(fx.gh.calls[0], ['api', `projects/:id/repository/commits/${sha}/statuses?per_page=100&page=1`]);
  });

  // Tests / edge
  test('should pass the section and say to run the tests by hand when the repository has no CI', async t => {
    const fx = makeRepo(t, { ci: 'none', env: PROFILE_OFF });
    fx.gh.jobs = [];
    await fx.verify(goodPlan());
    assert.match(fx.section('Tests:'), /^result: pass$/m);
    assert.match(fx.section('Tests:'), /```\nno CI in this repository: run the tests by hand\n```/);
    await fx.noneFound();
    assert.equal((await fx.status()).code, 0);
  });
});

/** A plan of today: a test run as proof, no alone, no tries. */
const oldPlan = () => ({ items: [{ id: 'AC1', env: 'cloud', run: RUNNER }] });
const TOOL_TEST = { 'tool.test.mjs': "import { test } from 'node:test';\ntest('should pass for AC1', () => {});\n" };
const NEW_SECTIONS = /^## (Tests:|Cases:|Try:)|^profile:/m;

group('old runs and flags', () => {
  // Old / happy
  test('should keep the old rules for every command when the run has no realRun mark', async t => {
    const fx = makeRepo(t, { files: TOOL_TEST });
    await fx.open();
    const state = join(fx.run_dir, 'state.json');
    const saved = JSON.parse(readFileSync(state, 'utf8'));
    assert.equal(saved.realRun, true);
    delete saved.realRun;
    writeFileSync(state, JSON.stringify(saved));
    await fx.open(); // a second open keeps the old kind
    assert.equal('realRun' in JSON.parse(readFileSync(state, 'utf8')), false);
    assert.equal((await fx.plan(oldPlan())).code, 0);
    const r = await fx.run();
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.passed, ['AC1']);
    assert.doesNotMatch(fx.md(), NEW_SECTIONS);
    assert.equal((await fx.status()).code, 0);
    assert.equal((await fx.close()).code, 0);
    assert.deepEqual(fx.gh.calls, []);
  });

  // Off / happy
  test('should give the rules and sections of today when the four flags are false', async t => {
    const fx = makeRepo(t, { files: TOOL_TEST, env: OLD_RULES });
    const r = await fx.verify(oldPlan());
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.doesNotMatch(fx.md(), NEW_SECTIONS);
    assert.equal(r.out.open, undefined);
  });

  // Off / edge
  test('should accept a test run with no tries and write no Tests section when the real run flag is false', async t => {
    const fx = makeRepo(t, { files: TOOL_TEST, env: { VERIFY_REAL_RUN_ENABLED: 'false' } });
    const r = await fx.verify({ items: [{ ...oldPlan().items[0], alone: 'only the developer runs it' }] });
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.doesNotMatch(fx.md(), /^## (Tests:|Try:)/m);
    assert.match(fx.section('AC1'), /^profile: /m);
  });

  // Off / edge
  test('should ask for no alone and write no profile line when the profile flag is false', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    const r = await fx.verify(goodPlan([greet('AC1', { alone: undefined })]));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.doesNotMatch(fx.md(), /^(profile|users):/m);
    assert.match(fx.section('Tests:'), /^node 24: success$/m);
  });

  // CaseFlags / edge
  test('should write no Cases section when the cases check flag is false', async t => {
    const fx = makeRepo(t, { env: { ...PROFILE_OFF, VERIFY_CASES_CHECK_ENABLED: 'false' }, branch: { 'src/a.mjs': 'export const f = n => (n ? 1 : 2);\n' } });
    await fx.verify(goodPlan());
    assert.doesNotMatch(fx.md(), /^## Cases:/m);
    await fx.noneFound();
    assert.equal((await fx.status()).code, 0);
  });

  // BugFlag / happy
  test('should ask for no verdict on an item that failed before when the bug tests flag is false', async t => {
    const fx = makeRepo(t, { env: { ...PROFILE_OFF, VERIFY_BUG_TESTS_ENABLED: 'false' } });
    const plan = goodPlan([greet('AC1', { run: 'cat "$HOME/note" 2>/dev/null || echo broken', expect: 'fine' })]);
    assert.deepEqual((await fx.verify(plan)).out.failed.map(f => f.id), ['AC1']);
    writeFileSync(join(fx.base, 'note'), 'fine\n');
    await fx.run();
    await fx.noneFound();
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
    assert.equal(existsSync(join(fx.repo, 'docs', 'verify', 'demo.md')), true);
    assert.match(fx.section('AC1'), /^result: pass$/m);
  });

  // Off / fail
  test('should stop with exit 2 and the fix when the real run or profile flag is not true or false', async t => {
    const fx = makeRepo(t);
    for (const name of ['VERIFY_REAL_RUN_ENABLED', 'VERIFY_PROFILE_ENABLED']) {
      fx.env[name] = 'maybe';
      const r = await fx.cli(['open', '--slug', 'demo']);
      assert.equal(r.code, 2, name);
      assert.deepEqual(r.out.errors, [`${name}=maybe is not valid: use true or false`]);
      delete fx.env[name];
    }
  });
});

describe('verify command', { concurrency: true }, () => {
  for (const [name, fn] of all) describe(name, { concurrency: true }, fn);
});
