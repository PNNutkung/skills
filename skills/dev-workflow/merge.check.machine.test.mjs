// Integration: `workflow.mjs merge-check` in-process on a real git repo with a bare origin and fake gh and glab functions (ADR 0044):
// a job that got no machine, GitLab, and a server that is not known (condition 7).
// The fixture may merge; each test changes one thing and expects the one reason that names it.
// flags: defaults (no test sets a flag of this skill)
// Run: node --test skills/dev-workflow/merge.check.machine.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { CI_RUN, MR, checkRun, inRepo, job, noMachineJob, workflowRun } from './fixtures/merge.mjs';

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
const refusedNaming = async (fx, reason) => assert.match((await refused(fx)).join('\n'), reason);

const MAC = 'test (macos)';

describe('a job that got no machine', { concurrency: true }, () => {
  const B = { merge: 'B' };
  const none = noMachineJob(MAC);
  // NoMachine / fail
  for (const [state, attempts, conclusion] of [
    ['it failed in attempt 1 and got no machine in 2 and 3', [job(MAC, 'failure'), none, none], 'cancelled'],
    ['it was cancelled on its machine in attempt 3', [none, none, job(MAC, 'cancelled')], 'cancelled'],
    ['it was cancelled on its machine in attempt 2', [none, job(MAC, 'cancelled'), none], 'cancelled'],
    ['it timed out', [none, none, job(MAC, 'timed_out')], 'timed_out'],
    ['it had only 2 attempts', [none, none], 'cancelled'],
    ['it had only 1 attempt', [none], 'cancelled'],
  ]) test(`should name the job with choice B when ${state}`, inRepo(fx => { fx.server.failing(MAC, attempts, conclusion); return refusedFor(fx, /test \(macos\)/); }, B));

  // NoMachine / fail
  test('should name the job when it got no machine in 3 attempts with choice A', inRepo(fx => { fx.server.failing(MAC, [none, none, none]); return refusedFor(fx, /test \(macos\)/); }));

  // NoMachine / fail
  test('should name the other check when it failed beside a job with no machine', inRepo(async fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.statuses.push({ context: 'ci/old', state: 'failure' });
    await refusedNaming(fx, /ci\/old/);
  }, B));

  // NoMachine / edge
  test('should pass when the server gives null for the machine of each attempt', inRepo(async fx => {
    const empty = { ...none, runner_id: null, runner_name: null };
    fx.server.failing(MAC, [empty, empty, empty, empty]);
    await passes(fx, 'B');
  }, B));

  // NoMachine / edge
  test('should pass when a check that is not counted is pending beside it', inRepo(async fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.checkRuns.push(checkRun('exam-gate', null, { suite: 901, app: 'exam', status: 'queued' }));
    await passes(fx, 'B');
  }, { ...B, notCounted: ['exam-gate'] }));

  // NoMachine / fail
  test('should name the job when one attempt does not list it', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.jobs[`${CI_RUN}/2`].pop();
    return refusedFor(fx, /test \(macos\)/);
  }, B));

  // NoMachine / fail
  test('should name the check when another app cancelled it and points at the run', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.checkRuns.at(-1).app.slug = 'other-ci';
    return refusedFor(fx, /test \(macos\)/);
  }, B));

  // NoMachine / fail
  test('should name the other run when it failed with no check beside a job with no machine', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.runs.push(workflowRun({ id: 71, name: 'Nightly', suite: 901, conclusion: 'startup_failure' }));
    return refusedNaming(fx, /Nightly/);
  }, B));

  // NoMachine / edge
  test('should name the job when the check does not say which run it is of', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    delete fx.server.checkRuns.at(-1).details_url;
    return refusedFor(fx, /test \(macos\)/);
  }, B));

  // NoMachine / edge
  test('should name the job when the attempts cannot be read', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.down = /attempts/;
    return refusedNaming(fx, /test \(macos\)|attempt/);
  }, B));

  // NoMachine / edge
  test('should name the job when the attempt that failed lists it on its second page', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.jobs[`${CI_RUN}/1`] = [...Array.from({ length: 110 }, (_, i) => job(`part ${i}`)), job(MAC, 'failure')];
    return refusedFor(fx, /test \(macos\)/);
  }, B));

  // NoMachine / edge
  test('should name the job when a job of the same name in another workflow was cancelled on its machine', inRepo(fx => {
    fx.server.failing(MAC, [none, none, none]);
    fx.server.checkRuns.push(checkRun(MAC, 'cancelled', { suite: 901, runId: 71 }));
    fx.server.runs.push(workflowRun({ id: 71, name: 'Nightly', suite: 901 }));
    fx.server.jobs['71/1'] = [job(MAC, 'cancelled')];
    return refusedNaming(fx, /test \(macos\)/);
  }, B));
});

describe('a merge request on GitLab', { concurrency: true }, () => {
  // MergeStrict / happy
  test('should pass when the pipeline of the commit is green', inRepo(fx => passes(fx), { pr: MR }));

  // MergeStrict / fail
  for (const status of ['failed', 'running', 'canceled']) {
    test(`should ask with choice B too when the pipeline is ${status}`, inRepo(fx => { fx.server.pipeline = { status }; return refusedNaming(fx, /pipeline|no .*green/i); }, { pr: MR, merge: 'B' }));
  }

  // MergeStrict / fail
  test('should name the state when the merge request is closed', inRepo(fx => { fx.server.mr.state = 'closed'; return refusedFor(fx, /closed/); }, { pr: MR }));

  // MergeStrict / edge
  test('should ask when the commit has no pipeline', inRepo(fx => { fx.server.pipeline = null; return refusedFor(fx, /pipeline|CI|check|green/i); }, { pr: MR }));

  // MergeStrict / edge
  test('should name the branch when the merge request goes into another one', inRepo(fx => { fx.server.mr.target = 'release-2'; return refusedFor(fx, /release-2/); }, { pr: MR }));
});

describe('a server it does not know', () => {
  // MergeStrict / edge
  test('should ask when the pull request is on neither GitHub nor GitLab', inRepo(fx => refused(fx).then(reasons => assert.match(reasons.join('\n'), /bitbucket\.org|pull request/)), { pr: 'https://bitbucket.org/o/r/pull-requests/3' }));
});
