// Integration (ADR 0052): the verify command on a fixture repo: plan refusals, tries and their verdicts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CASES_BODY, ISSUE, fakeGh, goodPlan, goodTries, greet, makeRepo } from './fixtures/realrun.mjs';

const RUNNER = 'node --test tool.test.mjs';
const verdictText = id => `${id}: no verdict yet: verify.mjs find --id ${id} --none, --bug or --use-case`;
const CI_ITEM = { id: 'AC2', env: 'cloud', ci: 'node 24' };
const PROFILE_OFF = { VERIFY_PROFILE_ENABLED: 'false' };

async function refusal(t, plan, opts) {
  const fx = makeRepo(t, opts);
  await fx.open();
  const r = await fx.plan(plan);
  assert.equal(r.code, 1, JSON.stringify(r.out));
  return r.out.errors;
}

// the suites run side by side too, to keep the file fast
const all = [];
const group = (name, fn) => all.push([name, fn]);

group('plan', () => {
  // Real / fail
  test('should refuse the item and name both ways on when its command starts a test runner', async t => {
    const errors = await refusal(t, goodPlan([greet('AC1', { run: RUNNER, expect: undefined })]));
    assert.deepEqual(errors, [`AC1: "${RUNNER}" runs tests, and CI runs them already: give the command that a user runs, or ci with inside: "<why no user can see it>"`]);
  });

  // Real / happy
  test('should accept the plan when each item is a command that a user runs', async t => {
    const fx = makeRepo(t);
    await fx.open();
    const r = await fx.plan(goodPlan());
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.plan.map(e => e.run), ['node tool.mjs greet']);
  });

  // Inside / fail
  test('should ask why no user can see it when a CI item has no inside', async t => {
    const errors = await refusal(t, goodPlan([greet(), CI_ITEM]), { items: ['AC1', 'AC2'] });
    assert.deepEqual(errors, ['AC2: an item proved by CI needs inside: "<why no user can see it>" (one sentence)']);
  });

  // Alone / fail
  test('should ask who uses it when an item has neither alone nor users', async t => {
    const errors = await refusal(t, goodPlan([greet('AC1', { alone: undefined })]));
    assert.deepEqual(errors, ['AC1: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"']);
  });

  // Place / fail
  test('should refuse many users when the environment of the item is production', async t => {
    const entry = greet('AC1', { env: 'production', alone: undefined, users: { check: 'true' } });
    const errors = await refusal(t, goodPlan([entry]), { booked: '[production] the live system' });
    assert.deepEqual(errors, ['AC1: many users at once never run on "production": use this machine or a test system']);
  });

  // Errors / fail
  test('should ask for next when a check that must fail has no words for the user', async t => {
    const errors = await refusal(t, goodPlan([greet('AC1', { run: 'node tool.mjs save', exit: 1, expect: 'cannot write /nope' })]));
    assert.deepEqual(errors, ['AC1: a check that must fail needs next: "<words of the message that tell the user what to do>"']);
  });

  // Tries / fail
  test('should say how many tries it found when the plan has only 2', async t => {
    const errors = await refusal(t, { items: [greet()], tries: goodTries().slice(0, 2) });
    assert.deepEqual(errors, ['tries: 3 or more real runs outside the DoD are needed, of 3 or more kinds (wrong, twice, stop, other); found 2']);
  });

  // Tries / edge
  test('should ask for 3 kinds when 3 tries are all of the same kind', async t => {
    const errors = await refusal(t, { items: [greet()], tries: goodTries().map(x => ({ ...x, kind: 'wrong' })) });
    assert.deepEqual(errors, ['tries: 3 or more kinds are needed (wrong, twice, stop, other); found wrong']);
  });
});

group('must-fail items', () => {
  const mustFail = (run, more = {}) => greet('AC1', { run, exit: 1, expect: 'cannot write /nope', next: 'choose a folder that exists', ...more });

  // Errors / happy
  test('should pass the item when the message holds the next words and no stack trace', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    const r = await fx.verify(goodPlan([mustFail('node tool.mjs save')]));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
    assert.match(fx.section('AC1'), /^result: pass$/m);
  });

  // Errors / fail
  test('should fail the item with the missing words when the message does not say what to do', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    const r = await fx.verify(goodPlan([mustFail('node tool.mjs mute')]));
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.failed, [{ id: 'AC1', why: ['the message does not tell the user what to do: "choose a folder that exists" is not in the output'] }]);
  });

  // Errors / edge
  test('should fail the item with the trace line when the message holds the words and a stack trace', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    const r = await fx.verify(goodPlan([mustFail('node tool.mjs crash')]));
    assert.deepEqual(r.out.failed, [{ id: 'AC1', why: ['the user would see a stack trace: "at main (/x/cli.mjs:12:3)"'] }]);
  });
});

group('tries', () => {
  // Tries / happy
  test('should run each try for real and keep it waiting with its output when the run ends', async t => {
    const fx = makeRepo(t);
    const r = await fx.verify(goodPlan());
    assert.equal(r.code, 1, JSON.stringify(r.out));
    assert.deepEqual(r.out.passed, ['AC1']);
    assert.deepEqual(r.out.open, ['T1', 'T2', 'T3'].map(verdictText));
    assert.match(fx.section('Try:T1'), /^run: node tool\.mjs nope\nresult: waiting$/m);
    assert.match(fx.section('Try:T1'), /```\nunknown command: nope\n```/);
    assert.match(fx.section('Try:T2'), /```\nhello world\nhello world\n```/);
  });

  // Tries / edge
  test('should run one try and exit 0 with the rest listed when --only names it', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.open();
    fx.putPlan(goodPlan());
    const r = await fx.run('--only', 'T1');
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.ok(r.out.open.includes(verdictText('T1')), JSON.stringify(r.out.open));
    assert.match(fx.section('Try:T1'), /unknown command: nope/);
    assert.doesNotMatch(fx.md(), /^## Try:T2$/m);
  });

  // Finds / happy
  test('should exit 0 on status and close when each try has the verdict nothing found', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.verify(goodPlan());
    await fx.noneFound();
    assert.match(fx.section('Try:T1'), /^result: nothing found$/m);
    const status = await fx.status();
    assert.equal(status.code, 0, JSON.stringify(status.out));
    const closed = await fx.close();
    assert.equal(closed.code, 0, JSON.stringify(closed.out));
  });

  // Finds / fail
  test('should exit 1 on status and close when a try has no verdict', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.verify(goodPlan());
    await fx.noneFound(['T1', 'T2']);
    const status = await fx.status();
    assert.equal(status.code, 1);
    assert.ok(status.out.errors.includes(verdictText('T3')), JSON.stringify(status.out.errors));
    const closed = await fx.close();
    assert.equal(closed.code, 1);
    assert.ok(closed.out.errors.includes(verdictText('T3')), JSON.stringify(closed.out.errors));
  });

  // Finds / fail
  test('should refuse a bug when it has no issue link', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.verify(goodPlan());
    const r = await fx.find('T1', '--bug', 'no help is shown');
    assert.equal(r.code, 1);
    assert.deepEqual(r.out.errors, ['T1: the bug has no issue: give --issue <url>']);
    assert.match(fx.section('Try:T1'), /^result: waiting$/m);
  });

  // BugIssue / fail
  test('should print the section to fill in and refuse when the issue names only a unit test', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh = fakeGh({ issue: '## Test cases\n- unit: should refuse an unknown command name\n' });
    await fx.verify(goodPlan());
    const r = await fx.find('T1', '--bug', 'no help is shown', '--issue', ISSUE);
    assert.equal(r.code, 1);
    assert.ok(r.out.errors[0].startsWith('T1: the issue names no integration, no e2e test: add this section to it and fill it in\n## Test cases'), r.out.errors[0]);
    assert.deepEqual(fx.gh.calls.at(-1), ['api', '--hostname', 'github.com', 'repos/o/r/issues/7']);
  });

  // BugIssue / happy
  test('should write the bug and its issue into the try when the issue names all three tests', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.verify(goodPlan());
    const r = await fx.find('T1', '--bug', 'no help is shown', '--issue', ISSUE);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.deepEqual(r.out.open, ['T2', 'T3'].map(verdictText));
    assert.match(fx.section('Try:T1'), /^result: bug\nfound: no help is shown\nissue: https:\/\/github\.com\/o\/r\/issues\/7$/m);
  });

  // BugIssue / edge
  test('should read the test cases from the file when find gets --issue-body', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh = fakeGh({ issue: 'nothing here' });
    await fx.verify(goodPlan());
    const file = join(fx.base, 'issue.md');
    writeFileSync(file, CASES_BODY);
    const r = await fx.find('T1', '--bug', 'no help is shown', '--issue', ISSUE, '--issue-body', file);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(fx.section('Try:T1'), /^result: bug$/m);
  });

  // Finds / edge
  test('should accept a use case when it has its issue and no test cases', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    fx.gh = fakeGh({ issue: 'no cases here' });
    await fx.verify(goodPlan());
    const r = await fx.find('T1', '--use-case', 'list the commands', '--issue', ISSUE);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(fx.section('Try:T1'), /^result: use case\nfound: list the commands\nissue: https:\/\/github\.com\/o\/r\/issues\/7$/m);
  });

  // Finds / fail
  test('should exit 2 when find gets no verdict', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    await fx.verify(goodPlan());
    const r = await fx.find('T1');
    assert.equal(r.code, 2, JSON.stringify(r.out));
    assert.match(fx.section('Try:T1'), /^result: waiting$/m);
  });

  // Finds / edge
  test('should keep the verdict for the same output and wait again when the output changes', async t => {
    const fx = makeRepo(t, { env: PROFILE_OFF });
    const plan = goodPlan();
    plan.tries[0] = { ...plan.tries[0], run: 'cat "$HOME/note" 2>/dev/null || echo first' };
    await fx.verify(plan);
    await fx.noneFound();
    const same = await fx.run();
    assert.equal(same.code, 0, JSON.stringify(same.out));
    assert.match(fx.section('Try:T1'), /^result: nothing found$/m);
    writeFileSync(join(fx.base, 'note'), 'second\n');
    const changed = await fx.run();
    assert.equal(changed.code, 1);
    assert.deepEqual(changed.out.open, [verdictText('T1')]);
    assert.match(fx.section('Try:T1'), /^result: waiting$/m);
  });
});

describe('verify command', { concurrency: true }, () => {
  for (const [name, fn] of all) describe(name, { concurrency: true }, fn);
});
