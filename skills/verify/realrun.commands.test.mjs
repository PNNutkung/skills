// Integration (ADR 0052): the commands of verify around a real run: open again, status before a run, record of another machine, find in an older run.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { ciAll } from './ci.mjs';
import { ghBin, goodPlan, greet, makeRepo } from './fixtures/realrun.mjs';
import { checkPlan } from './plan.mjs';
import { freshCi } from './realrun.mjs';
import { oneLine } from './section.mjs';
import { checkUse } from './users.mjs';

const QUICK = { VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false' };
const OFF = { ...QUICK, VERIFY_REAL_RUN_ENABLED: 'false' };
const stateOf = fx => JSON.parse(readFileSync(join(fx.run_dir, 'state.json'), 'utf8'));

describe('the commands around a real run', { concurrency: true }, () => {
  // Old / edge
  test('should keep the new rules when an open run is opened again', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.open();
    assert.equal(stateOf(fx).realRun, true);
    await fx.open();
    assert.equal(stateOf(fx).realRun, true);
  });

  // Tests / edge
  test('should write no file on status and name what is open when nothing ran yet', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.open();
    fx.putPlan(goodPlan());
    const r = await fx.status();
    assert.equal(r.code, 1);
    assert.ok(r.out.errors.includes('Tests: the CI jobs were not read: verify.mjs run'), JSON.stringify(r.out.errors));
    assert.throws(() => fx.md(), { code: 'ENOENT' });
    assert.deepEqual(fx.gh.calls, []);
  });

  // BugTests / edge
  test('should ask for a verdict when the output of another machine failed before it passed', async t => {
    const fx = makeRepo(t, { items: ['AC1', 'AC2'], booked: '[cloud] this container; [mac] one real run', env: QUICK });
    await fx.open();
    fx.answers('A1: yes, on my mac\n');
    fx.putPlan(goodPlan([greet(), { id: 'AC2', env: 'mac', remote: true, approved: 'A1', run: 'tool save', exit: 1, expect: 'cannot write', next: 'choose a folder' }]));
    const file = join(fx.base, 'out.txt'), record = text => { writeFileSync(file, text); return fx.cli(['record', '--id', 'AC2', '--exit', '1', '--file', file, '--from', 'the mac of the user']); };
    const bad = await record('cannot write /x\n');
    assert.deepEqual([bad.code, bad.out.why], [1, ['the message does not tell the user what to do: "choose a folder" is not in the output']]);
    const good = await record('cannot write /x: choose a folder that exists\n');
    assert.equal(good.code, 0, JSON.stringify(good.out));
    assert.match(fx.section('AC2'), /^failed-before: \w{40} the message does not tell the user what to do/m);
    const found = await fx.find('AC2', '--plan-mistake', 'the wrong folder was used');
    assert.equal(found.code, 0, JSON.stringify(found.out));
  });

  // Off / edge
  test('should record another machine by the old rules when the real run and bug flags are false', async t => {
    const fx = makeRepo(t, { items: ['AC1', 'AC2'], booked: '[cloud] this container; [mac] one real run', env: { ...OFF, VERIFY_BUG_TESTS_ENABLED: 'false' } });
    await fx.open();
    fx.answers('A1: yes, on my mac\n');
    fx.putPlan({ items: [greet(), { id: 'AC2', env: 'mac', remote: true, approved: 'A1', run: 'tool save', exit: 1, expect: 'cannot write' }] });
    const file = join(fx.base, 'out.txt');
    writeFileSync(file, 'cannot write /x\n');
    const r = await fx.cli(['record', '--id', 'AC2', '--exit', '1', '--file', file, '--from', 'the mac of the user']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const none = await fx.find('T1', '--none');
    assert.match(none.out.errors[0], /^find is for a run with VERIFY_REAL_RUN_ENABLED or VERIFY_BUG_TESTS_ENABLED on/);
  });

  // BugFlag / edge
  test('should still take the verdict of an item when only the bug flag is on', async t => {
    const fx = makeRepo(t, { env: OFF });
    await fx.open();
    fx.putPlan({ items: [greet('AC1', { run: 'node tool.mjs nope' })] });
    await fx.run();
    fx.putPlan({ items: [greet()] });
    await fx.run();
    const r = await fx.find('AC1', '--plan-mistake', 'the wrong command was in the plan');
    assert.equal(r.code, 0, JSON.stringify(r.out));
  });

  // Finds / fail
  test('should show the errors of the plan when find runs with a broken plan', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.verify(goodPlan());
    fx.putPlan({ items: [greet()] });
    const r = await fx.find('T1', '--none');
    assert.equal(r.code, 1);
    assert.match(r.out.errors[0], /^tries: 3 or more real runs outside the DoD are needed/);
  });

  // Finds / fail
  test('should not hide an unexpected error when the verify file is a folder', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.open();
    fx.putPlan(goodPlan());
    mkdirSync(join(fx.repo, 'docs', 'verify', 'demo.md'), { recursive: true });
    await assert.rejects(fx.run(), { code: 'EISDIR' });
  });

  // Accept / edge
  test('should pass an item with no command when the user accepted it', async t => {
    const fx = makeRepo(t, { items: ['AC1', 'AC2'], env: QUICK });
    await fx.open();
    fx.answers('A1: fine without a run\n');
    fx.putPlan(goodPlan([greet(), { id: 'AC2', env: 'cloud', accepted: 'A1', missed: false }]));
    const r = await fx.run();
    assert.deepEqual(r.out.passed, ['AC1', 'AC2'], JSON.stringify(r.out));
  });

  // Tests / happy
  test('should call glab from the PATH when the jobs are on GitLab', t => {
    const fx = makeRepo(t), { dir } = ghBin(fx.base), old = process.env.PATH;
    writeFileSync(join(dir, 'glab'), '#!/bin/sh\necho \'[{"name":"unit","status":"success"}]\'\n');
    chmodSync(join(dir, 'glab'), 0o755);
    process.env.PATH = `${dir}${delimiter}${old}`;
    try { assert.deepEqual(ciAll({ sha: 'abc1234', cwd: fx.repo, gitlab: true, hasCi: true }).jobs.map(j => [j.name, j.state]), [['unit', 'success']]); } finally { process.env.PATH = old; }
  });

  // Tests / edge
  test('should read the jobs of the current commit when the section does not name one', t => {
    const fx = makeRepo(t), text = freshCi('', {}, { repo: fx.repo, gh: fx.gh });
    const head = fx.git('rev-parse', 'HEAD');
    assert.ok(text.includes(`commit: ${head}`));
    assert.ok(freshCi(text.replace(/^commit: .*\n/m, '').replace('result: pass', 'result: fail'), {}, { repo: fx.repo, gh: fx.gh }).includes(`commit: ${head}`));
  });
});

describe('the plan of a real run', () => {
  // Tests / fail
  test('should ask for the reason when a CI job is not counted without one', () => {
    const errors = checkPlan({ ...goodPlan(), ci: { notCounted: { deploy: '', 'exam gate': 'a person starts it' } } }, { items: [{ id: 'AC1' }], booked: ['cloud'], real: true }).errors;
    assert.deepEqual(errors, ['ci.notCounted: deploy needs a reason']);
  });

  // Users / fail
  test('should refuse users when it is null or has no levels', () => {
    const errors = users => checkUse({ id: 'AC1', kind: 'run', users });
    assert.match(errors(null)[0], /^AC1: say who uses it/);
    assert.deepEqual(errors({ levels: [], check: 'true' }), ['AC1: users.levels must be rising whole numbers from 1 to 200']);
    assert.equal(oneLine(undefined), '');
  });
});
