// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// a lost run, open retro proposals and the flag.
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (the flag tests set WORKFLOW_EARLY_MERGE_ENABLED; every other test sets no flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.lost.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { LOG_FILE, SLUG, inRepo, retroLogText } from './fixtures/merge.mjs';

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

  // allow: Kill LostRun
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

  // allow: Kill RoundsFlags
  // RoundsFlags / fail
  test('should stop with the fix when the flag is not true or false', inRepo(async fx => {
    const r = await fx.check([], { env: { [FLAG]: 'maybe' } });
    assert.equal(r.code, 2, show(r));
    assert.match(r.out.errors[0], /WORKFLOW_EARLY_MERGE_ENABLED=maybe is not valid: use true or false/);
    assert.equal(existsSync(join(fx.run, 'merge.json')), false);
  }));
});
