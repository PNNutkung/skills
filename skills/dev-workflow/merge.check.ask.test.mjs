// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the later yes of the user, a lost run, open retro proposals and the flag.
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (the flag tests set WORKFLOW_EARLY_MERGE_ENABLED; every other test sets no flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.ask.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { LOG_FILE, SLUG, TAKEN_BACK, inRepo, retroLogText } from './fixtures/merge.mjs';

const show = r => JSON.stringify(r.out);
const passes = async (fx, choice = 'A', argv = []) => assert.deepEqual(await fx.verdict(argv), { code: 0, ok: true, commit: fx.head(), choice, reasons: [], saved: fx.head() });
/** exit 1, the reasons, and nothing in RUN/merge.json that lets the merge run */
async function refused(fx, argv = [], deps) {
  const r = await fx.verdict(argv, deps);
  assert.deepEqual([r.code, r.ok, r.saved, r.reasons?.length > 0], [1, false, null, true], JSON.stringify(r));
  return r.reasons;
}
async function refusedFor(fx, reason, argv, deps) {
  const reasons = await refused(fx, argv, deps);
  assert.equal(reasons.length, 1, `one thing is wrong, so one reason: ${JSON.stringify(reasons)}`);
  assert.match(reasons[0], reason);
}

describe('the later yes of the user', { concurrency: true }, () => {
  const answer = (fx, id, time = new Date().toISOString()) => fx.write(fx.run, 'answers.md', `${id}: merge it anyway, CI is known to be broken\n${time ? `time: ${time}\n` : ''}`);
  const red = fx => fx.server.statuses.push({ context: 'ci/old', state: 'failure' }, { context: 'ci/older', state: 'failure' });

  // AskAgain / happy
  test('should pass for this commit when the user said yes after the reasons', inRepo(async fx => {
    red(fx);
    const reasons = (await refused(fx)).join('\n');
    for (const name of [/ci\/old\b/, /ci\/older/]) assert.match(reasons, name);
    assert.deepEqual([fx.mergeJson().ok, fx.mergeJson().commit], [false, fx.head()]);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    assert.deepEqual(fx.mergeJson().answers, { A5: fx.head() });
  }));

  // AskAgain / happy
  test('should pass when the user chose to be asked and then said yes', inRepo(async fx => {
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
  }, { merge: 'C' }));

  // AskAgain / fail
  test('should refuse the answer when it was given for another commit', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    const first = fx.head();
    fx.commit({ 'docs/notes.md': 'one more\n' });
    await refused(fx);
    answer(fx, 'A5'); // the same id with a new time: it still belongs to the first commit
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /\bA5\b/);
    assert.equal(fx.mergeJson().answers.A5, first);
    fx.write(fx.run, 'answers.md', `A6: yes, this one too\ntime: ${new Date().toISOString()}\n`);
    await passes(fx, 'A6', ['--answer', 'A6']);
  }));

  // AskAgain / fail
  for (const [state, prepare] of [
    ['is not in the answers of the run', fx => answer(fx, 'A9')],
    ['is older than the refusal', fx => answer(fx, 'A5', '2026-01-04T00:00:00.000Z')],
    ['is 2 seconds older than the refusal', fx => answer(fx, 'A5', new Date(Date.parse(fx.mergeJson().at) - 2000).toISOString())],
    ['has no time', fx => answer(fx, 'A5', null)],
  ]) {
    test(`should refuse when the answer ${state}`, inRepo(async fx => {
      red(fx);
      await refused(fx);
      prepare(fx);
      assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /\bA5\b/);
    }));
  }

  // AskAgain / fail
  test('should refuse the answer when this commit was never refused', inRepo(async fx => {
    red(fx);
    answer(fx, 'A5');
    await refused(fx, ['--answer', 'A5']);
  }));

  // AskAgain / fail
  test('should refuse the answer when the pull request holds another commit than HEAD', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.pr.sha = fx.codeSha;
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), new RegExp(fx.codeSha.slice(0, 7)));
  }));

  // AskAgain / edge
  test('should pass when the answer has two lines and its time is the second of the refusal', inRepo(async fx => {
    red(fx);
    await refused(fx);
    fx.write(fx.run, 'answers.md', `A5: merge it anyway\nthe broken check is old\ntime: ${fx.mergeJson().at.replace(/\.\d+Z$/, 'Z')}\n`);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));

  // AskAgain / edge
  test('should pass when merge-check refused again between the first refusal and the answer', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await refused(fx);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));

  // AskAgain / fail
  test('should refuse the answer and name only the new reason when a reason came after the refusal', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.statuses.push({ context: 'ci/new', state: 'failure' });
    const reasons = await refused(fx, ['--answer', 'A5']);
    assert.deepEqual([reasons.length, /ci\/new/.test(reasons[0]), fx.mergeJson().asked.length], [1, true, 3], JSON.stringify(reasons));
    fx.write(fx.run, 'answers.md', 'A5: yes\ntime: 2026-01-04T00:00:00.000Z\n');
    await refused(fx, ['--answer', 'A5']); // the refusal has a new time
    answer(fx, 'A6');
    await passes(fx, 'A6', ['--answer', 'A6']);
  }));

  // AskAgain / fail
  test('should refuse an answer that passed before when a new reason came', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    fx.server.statuses.push({ context: 'ci/new', state: 'failure' });
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /ci\/new/);
  }));

  // AskAgain / fail
  test('should refuse the answer when the user took the plan back once more after it', inRepo(async fx => {
    fx.write(fx.dodRun, 'plan.json', TAKEN_BACK);
    await refused(fx);
    answer(fx, 'A5');
    await passes(fx, 'A5', ['--answer', 'A5']);
    fx.write(fx.dodRun, 'plan.json', { ...TAKEN_BACK, time: '2026-02-01T00:00:00.000Z' });
    assert.match((await refused(fx, ['--answer', 'A5'])).join('\n'), /took the approval of the plan back/);
  }));

  // AskAgain / edge
  test('should still pass on the answer when a reason went away', inRepo(async fx => {
    red(fx);
    await refused(fx);
    answer(fx, 'A5');
    fx.server.statuses.pop();
    await refused(fx);
    await passes(fx, 'A5', ['--answer', 'A5']);
    await passes(fx, 'A5', ['--answer', 'A5']);
  }));

  // AskAgain / edge
  test('should take the pass back and keep its time when the answer does not count', inRepo(async fx => {
    await passes(fx);
    const { at } = fx.mergeJson();
    await refused(fx, ['--answer', 'A9']);
    assert.deepEqual([fx.mergeJson().at, fx.mergeJson().asked], [at, []]);
  }));
});

describe('a run folder that is gone', { concurrency: true }, () => {
  /** the container is gone: no run, no DoD folder; `status` finds the step again from the repo and the pull request */
  async function lose(fx) {
    rmSync(fx.run, { recursive: true }); rmSync(fx.dodRun, { recursive: true });
    const status = await fx.call(['status', '--slug', SLUG]);
    assert.deepEqual([status.code, status.out.step, status.out.resumed], [0, 'done', true], show(status));
  }

  // LostRun / happy
  test('should merge on a new yes of the user when the approval is lost', inRepo(async fx => {
    await lose(fx);
    assert.match((await refused(fx)).join('\n'), /plan/i);
    fx.write(fx.run, 'answers.md', `A1: yes, merge it\ntime: ${new Date().toISOString()}\n`);
    await passes(fx, 'A1', ['--answer', 'A1']);
  }));

  // LostRun / fail
  test('should ask when the state of the run cannot be read', inRepo(async fx => {
    fx.write(fx.run, 'state.json', '{"slug":');
    const r = await fx.check(['--slug', SLUG]);
    assert.notEqual(r.code, 0, show(r));
    assert.equal(r.out.ok, false);
    assert.notEqual(fx.mergeJson()?.ok, true);
  }));

  // LostRun / edge
  test('should not pass on an old merge.json when the approval is gone', inRepo(async fx => {
    await passes(fx);
    for (const dir of [fx.run, fx.dodRun]) rmSync(join(dir, 'plan.json'));
    await refusedFor(fx, /plan/i);
    assert.equal(fx.mergeJson().ok, false);
  }));
});

describe('open retro proposals', { concurrency: true }, () => {
  // RetroAfter / happy
  test('should pass when the retro line says that 2 proposals are open', inRepo(async fx => {
    fx.commit({ [LOG_FILE]: retroLogText('open 2') });
    await passes(fx);
  }));

  // RetroAfter / fail
  test('should name the step when the retro is not done yet', inRepo(async fx => { fx.setState({ step: 'retro' }); await refusedFor(fx, /\bretro\b/); }));

  // RetroAfter / edge
  test('should move from retro to done and then pass when the proposals are still open', inRepo(async fx => {
    fx.commit({ [LOG_FILE]: retroLogText('open 2') });
    fx.setState({ step: 'retro' });
    const r = await fx.call(['next'], { env: { WORKFLOW_WIKI_CHECK_ENABLED: 'false' } }); // the wiki gate is not the subject
    assert.equal(r.out.step, 'done', show(r));
    await passes(fx);
  }));
});

describe('the flag of the early merge', { concurrency: true }, () => {
  const FLAG = 'WORKFLOW_EARLY_MERGE_ENABLED';
  // RoundsFlags / happy
  test('should pass when the flag is true', inRepo(async fx => {
    const r = await fx.check([], { env: { [FLAG]: 'TRUE' } });
    assert.equal(r.code, 0, show(r));
  }));

  // RoundsFlags / edge
  test('should say that it is off when the flag is false', inRepo(fx => refusedFor(fx, new RegExp(FLAG), [], { env: { [FLAG]: 'false' } })));

  // RoundsFlags / fail
  test('should stop with the fix when the flag is not true or false', inRepo(async fx => {
    const r = await fx.check([], { env: { [FLAG]: 'maybe' } });
    assert.equal(r.code, 2, show(r));
    assert.match(r.out.errors[0], /WORKFLOW_EARLY_MERGE_ENABLED=maybe is not valid: use true or false/);
    assert.equal(existsSync(join(fx.run, 'merge.json')), false);
  }));
});
