// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// the CI of HEAD on GitHub (condition 7).
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.ci.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRun, inRepo, job, workflowRun } from './fixtures/merge.mjs';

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

describe('condition 7: the CI of HEAD', { concurrency: true }, () => {
  // MergeStrict / fail
  for (const [state, change, reason] of [
    ['a job failed', s => s.failing('e2e tests', [job('e2e tests', 'failure')], 'failure'), /e2e tests/],
    ['a job timed out', s => s.failing('e2e tests', [job('e2e tests', 'timed_out')], 'timed_out'), /e2e tests/],
    ['a check of another app failed', s => s.checkRuns.push(checkRun('coverage bot', 'failure', { suite: 901, app: 'coverage' })), /coverage bot/],
    ['a check of another app is still running', s => s.checkRuns.push(checkRun('coverage bot', null, { suite: 901, app: 'coverage', status: 'in_progress' })), /coverage bot/],
    ['a commit status failed', s => s.statuses.push({ context: 'ci/old', state: 'failure' }), /ci\/old/],
    ['a commit status has an error', s => s.statuses.push({ context: 'ci/old', state: 'error' }), /ci\/old/],
    ['a commit status is pending', s => s.statuses.push({ context: 'ci/old', state: 'pending' }), /ci\/old/],
    ['a workflow run waits and has no job yet', s => { s.runs.push(workflowRun({ id: 71, name: 'Deploy preview', status: 'queued', suite: 901 })); s.jobs['71/1'] = []; }, /Deploy preview/],
  ]) test(`should name it when ${state}`, inRepo(fx => { change(fx.server); return refusedFor(fx, reason); }));

  // MergeStrict / fail
  test('should ask when the commit has no check at all', inRepo(fx => { Object.assign(fx.server, { checkRuns: [], statuses: [], runs: [], jobs: {} }); return refusedFor(fx, /CI|check|green/i); }));

  // MergeStrict / edge
  test('should pass when the commit has only one green commit status', inRepo(async fx => {
    Object.assign(fx.server, { checkRuns: [], runs: [], jobs: {} });
    await passes(fx);
  }));

  // MergeStrict / edge
  test('should pass when the only pending job of a run is not counted', inRepo(async fx => {
    fx.server.checkRuns.push(checkRun('exam-gate', null, { suite: 901, status: 'in_progress', runId: 71 }));
    fx.server.runs.push(workflowRun({ id: 71, name: 'Exam', status: 'in_progress', suite: 901 }));
    fx.server.jobs['71/1'] = [job('exam-gate', null, 'in_progress')];
    await passes(fx);
  }, { notCounted: ['exam-gate'] }));

  // MergeStrict / edge
  test('should name the check when it failed although it may stay pending', inRepo(fx => {
    fx.server.checkRuns.push(checkRun('exam-gate', 'failure', { suite: 901, app: 'exam' }));
    return refusedFor(fx, /exam-gate/);
  }, { notCounted: ['exam-gate'] }));

  // MergeStrict / edge
  test('should name the check when it is on the second page of the list', inRepo(fx => {
    for (let i = 0; i < 120; i++) fx.server.checkRuns.push(checkRun(`part ${i}`, 'success', { suite: 901, app: 'parts' }));
    fx.server.checkRuns.push(checkRun('the last one', 'failure', { suite: 901, app: 'parts' }));
    return refusedFor(fx, /the last one/);
  }));

  // MergeStrict / edge
  test('should name the commit status when it is on the second page of the list', inRepo(fx => {
    for (let i = 0; i < 100; i++) fx.server.statuses.push({ context: `ci/part-${i}`, state: 'success' });
    fx.server.statuses.push({ context: 'ci/last', state: 'failure' });
    return refusedFor(fx, /ci\/last/);
  }));

  // LostRun / fail
  for (const [what, down] of [['the pull request', /pulls\/11$/], ['the check runs', /check-runs/], ['the commit statuses', /\/status\?/], ['the workflow runs', /actions\/runs\?/], ['anything', /./]]) {
    test(`should ask when GitHub does not give ${what}`, inRepo(async fx => { fx.server.down = down; await refused(fx); }));
  }

  // LostRun / edge
  test('should ask when GitHub answers with a page and no JSON', inRepo(async fx => { fx.server.raw = '<html>rate limit</html>'; await refused(fx); }));
});
