// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the run, the pull request and the approved plan (conditions 1 and 2).
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADR, ADR_FILE, CALC, T, TAKEN_BACK, VERIFY_FILE, inRepo, job, noMachineJob, planOf } from './fixtures/merge.mjs';

const MAC = 'test (macos)';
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

describe('a run that may merge', { concurrency: true }, () => {
  // MergeStrict / happy
  test('should pass and save the commit when every condition is true with choice A', inRepo(async fx => {
    await passes(fx);
    const { ok, commit, choice, at, reasons } = fx.mergeJson();
    assert.deepEqual({ ok, commit, choice, reasons }, { ok: true, commit: fx.head(), choice: 'A', reasons: [] });
    assert.match(at, /^\d{4}-\d\d-\d\dT[\d:.]+Z$/);
  }));

  // NoMachine / happy
  test('should pass when a job got no machine in 3 attempts with choice B', inRepo(async fx => {
    fx.server.failing(MAC, [noMachineJob(MAC), noMachineJob(MAC), noMachineJob(MAC)]);
    await passes(fx, 'B');
  }, { merge: 'B' }));

  // MergeStrict / edge
  test('should change nothing in the repo and only read from the server when it runs', inRepo(async fx => {
    const state = () => [fx.git(T.later, 'for-each-ref'), fx.git(T.later, 'status', '--porcelain'), fx.git(T.later, 'reflog'), fx.head()];
    const before = state();
    await passes(fx);
    assert.deepEqual(state(), before);
    assert.ok(fx.server.calls.length > 0);
    assert.deepEqual(fx.server.calls.filter(a => a[0] !== 'api' || a.length !== 2), [], 'each call is api PATH, so a GET');
  }));

  // MergeStrict / edge
  test('should judge the texts of the commit when the work tree has other ones', inRepo(async fx => {
    writeFileSync(join(fx.repo, ADR_FILE), ADR.replace('returns a boolean', 'returns a number'));
    writeFileSync(join(fx.repo, VERIFY_FILE), '');
    await passes(fx);
  }));

  // MergeStrict / edge
  test('should pass when only docs and tests changed after the review and the verify', inRepo(async fx => {
    fx.commit({ 'docs/notes.md': 'more\n', 'test/calc.test.mjs': '// another test\n' });
    await passes(fx);
  }));

  // MergeStrict / edge
  test('should pass when a high finding is fixed and low ones are accepted, kept and refuted', inRepo(async fx => {
    const fix = fx.commit({ [CALC]: 'export const isBig = n => n >= 10; // fixed\n' });
    const low = (id, state, more) => ({ id, severity: 'low', title: 't', state, ...more });
    fx.review({ commit: fx.codeSha, reviewer: 'r', findings: [{ id: 'F1', severity: 'high', title: 't', state: 'fixed', commits: [fix] }, low('F2', 'accepted', { answer: 'A3' }), low('F3', 'kept', { reason: 'only a name' }), low('F4', 'refuted', { reason: 'not true' })] });
    fx.setState({ mutation: { commit: fix } });
    fx.verify(fix);
    await passes(fx);
  }));
});

describe('condition 1: the step and the pull request', { concurrency: true }, () => {
  // MergeStrict / fail
  test('should name the step when the run is not at the step done', inRepo(fx => { fx.setState({ step: 'verify' }); return refusedFor(fx, /\bverify\b/); }));

  // MergeStrict / fail
  test('should name the head commit when the pull request holds another one than HEAD', inRepo(async fx => {
    fx.server.pr.sha = fx.codeSha;
    await refusedFor(fx, new RegExp(fx.codeSha.slice(0, 7)));
  }));

  // MergeStrict / edge
  test('should name the state when the pull request is closed', inRepo(fx => { fx.server.pr.state = 'closed'; return refusedFor(fx, /closed/); }));

  // MergeStrict / edge
  test('should name the branch when the pull request goes into another one than the default branch', inRepo(fx => { fx.server.pr.base = 'release-2'; return refusedFor(fx, /release-2/); }));

  // LostRun / edge
  test('should ask when no pull request of the branch is known', inRepo(fx => {
    fx.setState({ pr: undefined });
    fx.server.down = /pulls\?/;
    return refusedFor(fx, /no pull request of this branch is known/);
  }));
});

describe('condition 2: the approved plan', { concurrency: true }, () => {
  // PlanBound / fail
  for (const [part, from, to, reason] of [['Definition of done', 'big numbers are found', 'huge numbers are found', /definition of done|\bDoD\b/i], ['Interface', 'returns a boolean', 'returns a number', /interface/i]]) {
    test(`should name the ${part} when it changed after the approval`, inRepo(async fx => {
      fx.commit({ [ADR_FILE]: ADR.replace(from, to) });
      await refusedFor(fx, reason);
    }));
  }

  // PlanBound / edge
  test('should pass when only another section of the ADR changed', inRepo(async fx => {
    fx.commit({ [ADR_FILE]: ADR.replace('- none', '- a longer name') });
    await passes(fx);
  }));

  // MergeStrict / fail
  test('should ask when the user chose to be asked', inRepo(async fx => {
    const r = await fx.check();
    assert.equal(r.code, 1, show(r));
    assert.equal(r.out.choice, 'C');
    assert.equal(r.out.reasons.length, 1, show(r));
  }, { merge: 'C' }));

  // LostRun / fail
  test('should ask when there is no plan at all', inRepo(async fx => {
    for (const dir of [fx.run, fx.dodRun]) rmSync(join(dir, 'plan.json'));
    await refusedFor(fx, /plan/i);
  }));

  // LostRun / fail
  test('should ask when the plan is not JSON although the run has an older copy', inRepo(async fx => {
    fx.write(fx.dodRun, 'plan.json', '{"code": ');
    await refusedFor(fx, /plan/i);
  }));

  // LostRun / fail
  for (const text of ['null', '7', '"A"']) {
    test(`should ask when plan.json holds ${text}`, inRepo(async fx => {
      fx.write(fx.dodRun, 'plan.json', text);
      assert.match((await refused(fx)).join('\n'), /holds no plan/);
    }));
  }

  // LostRun / fail
  test('should ask when HEAD has no ADR of the work', inRepo(async fx => {
    fx.commit({ [ADR_FILE]: null });
    await refusedFor(fx, /no ADR of this work in HEAD/);
    writeFileSync(join(fx.repo, ADR_FILE), ADR);
    await refusedFor(fx, /no ADR of this work in HEAD/);
  }));

  // LostRun / edge
  test('should use the copy in the run when the folder of the DoD is gone', inRepo(async fx => {
    rmSync(fx.dodRun, { recursive: true });
    await passes(fx);
  }));

  // PlanBound / fail
  test('should ask when the user took the plan back after the design was locked', inRepo(async fx => {
    fx.write(fx.dodRun, 'plan.json', TAKEN_BACK);
    await refusedFor(fx, /back/i);
  }));

  // PlanBound / edge
  test('should use the later choice when the user approved the same plan again', inRepo(async fx => {
    fx.write(fx.dodRun, 'plan.json', planOf(ADR, { merge: 'B' }));
    await passes(fx, 'B');
  }));
});
