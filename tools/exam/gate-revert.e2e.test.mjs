// End-to-end tests of the round commands of gate.mjs: the exam of a merged change and its revert (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-revert.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, CUT, FULL_USD, gateFixture, plugin } from './fixtures/gate-testkit.mjs';
import { dirOf, expectCode, git, json, put, putCase } from './fixtures/testkit.mjs';

const near = (got, want, label) => assert.ok(Math.abs(got - want) < 1e-6, `${label ?? 'cost'}: got ${got}, want ${want}`);
const refused = (r, reason) => { expectCode(r, 1); assert.equal(r.out.ok, false); assert.match(r.out.reasons.join('\n'), reason); };
/** A fixture with an open round. */
async function opened(options) {
  const fx = await gateFixture(options);
  expectCode(await fx.gate('start'), 0);
  return fx;
}

describe('the exam of the last merged loop change', { concurrency: true }, () => {
  /** A fixture whose first round merged an add; -> { fx, number, merged } */
  async function mergedRound(how) {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD, ...plugin('0.0.2') });
    for (const args of [['try', '--commit', sha], ['final', '--commit', sha], ['post', '--pr', String(number)]]) expectCode(await fx.gate(...args), 0);
    return { fx, number, merged: fx.merge(number, how) };
  }

  // Revert / happy
  it('should examine the last merged loop change one time and go on when it scores the same', async () => {
    const { fx, number } = await mergedRound(), from = fx.calls().length;
    const r = await fx.gate('start');
    expectCode(r, 0);
    assert.deepEqual([r.out.state, r.out.recheck, r.out.branch], ['open', { pr: number, result: 'same' }, undefined]);
    near(r.out.spentUsd, FULL_USD);
    near(fx.reserved(`exam of merged pull request ${number}`), 2 * FULL_USD);
    assert.equal(fx.asked(from).length, 4);
    expectCode(await fx.gate('end'), 0);
    assert.equal((await fx.gate('start')).out.recheck, null, 'a round did it already');
    assert.equal(fx.asked(from).length, 4);
  });

  // Revert / fail
  it('should make a revert branch with one commit and end the round when the merged change scores lower', async () => {
    const { fx, number, merged } = await mergedRound();
    fx.onMain({ 'README.md': 'later\n', ...plugin('0.3.9') });
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    put(join(fx.base, 'fake', 'calls.jsonl'), ''); // the fake answers `flaky` only the first time it sees a case
    const r = await fx.gate('start');
    expectCode(r, 0);
    assert.deepEqual([r.out.state, r.out.recheck, r.out.branch], ['reverted', { pr: number, result: 'lower' }, `revert/loop-${number}`]);
    assert.equal(git(fx.repo, 'rev-parse', `${r.out.branch}^`), git(fx.repo, 'rev-parse', 'origin/main'));
    assert.deepEqual(git(fx.repo, 'diff', '--name-only', 'origin/main', r.out.branch).split('\n').sort(), ['.claude-plugin/plugin.json', fx.alpha]);
    assert.equal(git(fx.repo, 'show', `${r.out.branch}:${fx.alpha}`), git(fx.repo, 'show', `${merged}^:${fx.alpha}`));
    assert.equal(JSON.parse(git(fx.repo, 'show', `${r.out.branch}:.claude-plugin/plugin.json`)).version.split('.').map(Number).at(-1), 10, 'one more than the 9 of main');
    assert.match(git(fx.repo, 'log', '-1', '--format=%B', r.out.branch), new RegExp(`This reverts commit ${merged}`));
    assert.equal(git(fx.repo, 'worktree', 'list').split('\n').length, 1);
    refused(await fx.gate('try', '--commit', 'HEAD'), /no round is open/);
    assert.equal(git(join(fx.base, 'skills.git'), 'for-each-ref', '--format=%(refname)', 'refs/heads/revert'), '', 'nothing is pushed');
  });

  // Revert / edge
  it('should say why there is no revert branch when main changed the same text or took it back', async () => {
    for (const [edit, reason] of [[t => t.replace('Say alpha-four.', 'Say it now.'), /has conflicts/], [t => t.replace('Say alpha-four.\n', ''), /changes nothing/]]) {
      const { fx } = await mergedRound();
      fx.onMain({ [fx.alpha]: edit });
      fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
      put(join(fx.base, 'fake', 'calls.jsonl'), '');
      const r = await fx.gate('start');
      expectCode(r, 0);
      assert.equal(r.out.state, 'reverted');
      assert.match(r.out.reason, reason);
      assert.equal(git(fx.repo, 'branch', '--list', 'revert/*'), '');
    }
  });

  // Revert / edge
  it('should say unknown and go on when the merged change has no saved result or its cases changed', async () => {
    const fx = await gateFixture();
    fx.merge(fx.pull('loop/by-hand', { [fx.alpha]: ADD }).number);
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.recheck, fx.round(1).spentUsd], [0, { pr: 1, result: 'unknown' }, 0]);
    const next = await mergedRound();
    putCase(join(next.fx.hidden, 'cases'), 'alpha', 'velvet-alpha', 'alpha-two', 'WALRUS other. ');
    git(next.fx.hidden, 'commit', '-qam', 'other case');
    assert.equal((await next.fx.gate('start')).out.recheck.result, 'unknown');
  });

  // Revert / edge
  it('should compare with the result of the last round when a closed pull request was opened again for another change', async () => {
    const fx = await opened(), pr = fx.pull('loop/again', { [fx.alpha]: ADD });
    const round = async (sha, ...flags) => { for (const args of [['try', ...flags], ['final']]) expectCode(await fx.gate(...args, '--commit', sha), 0); };
    await round(pr.sha);
    expectCode(await fx.gate('post', '--pr', String(pr.number)), 0);
    fx.close(pr.number);
    expectCode(await fx.gate('start'), 0);
    const sha = fx.again(pr.number, { [fx.alpha]: text => CUT(text).replace('Say alpha-four.\n', '') });
    await round(sha, '--cut-case', 'alpha/one');
    fx.gh(s => { s.pulls[pr.number - 1].state = 'open'; });
    expectCode(await fx.gate('post', '--pr', String(pr.number)), 0);
    fx.merge(pr.number);
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.state, r.out.recheck], [0, 'open', { pr: pr.number, result: 'same' }]);
  });

  // Revert / edge
  it('should finish the exam of the merged change first when it was cut short', async () => {
    const { fx, number } = await mergedRound(), { sha } = fx.pull('loop/next', { [fx.alpha]: CUT });
    fx.close(2);
    fx.control({ crash: 9 });
    rmSync(fx.cache, { recursive: true });
    expectCode(await fx.gate('start'), 3);
    refused(await fx.gate('try', '--commit', sha), new RegExp(`merged pull request #${number} is not done`));
    fx.control({});
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.resumed, r.out.recheck.result], [0, true, 'same']);
  });

  /** The fake fails the case `one` the next time it sees it. */
  const spoilNext = fx => {
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    put(join(fx.base, 'fake', 'calls.jsonl'), '');
  };

  // Revert / fail
  it('should open no round when main still has the change that scored lower, and make its revert branch again', async () => {
    const { fx, number, merged } = await mergedRound({ isSquash: false }), branch = `revert/loop-${number}`;
    spoilNext(fx);
    assert.equal((await fx.gate('start')).out.branch, branch);
    git(fx.repo, 'branch', '-D', branch);
    refused(await fx.gate('start'), new RegExp(`main still has loop change #${number}, .*merge ${branch} first`));
    assert.equal(git(fx.repo, 'show', `${branch}:${fx.alpha}`), git(fx.repo, 'show', `${merged}^:${fx.alpha}`), 'a merge commit is reverted whole');
    assert.equal(existsSync(join(fx.hidden, 'rounds', '3.json')), false);
    git(fx.repo, 'push', '-q', 'origin', `${branch}:main`);
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.round, r.out.recheck], [0, 3, null]);
  });

  // Revert / fail
  it('should name the revert branch when other commits passed over the text but main has the change again', async () => {
    const { fx } = await mergedRound();
    spoilNext(fx);
    expectCode(await fx.gate('start'), 0);
    fx.onMain({ [fx.alpha]: t => t.replace('Say alpha-four.', 'Say it now.') });
    fx.onMain({ [fx.alpha]: t => t.replace('Say it now.', 'Say alpha-four.') });
    refused(await fx.gate('start'), /merge revert\/loop-1 first/);
  });

  // Revert / fail
  it('should open no round when only a linked rule changed after the change that scored lower', async () => {
    const { fx } = await mergedRound();
    spoilNext(fx);
    expectCode(await fx.gate('start'), 0);
    fx.onMain({ 'rules/r.md': 'Another rule text.\n' });
    refused(await fx.gate('start'), /merge revert\/loop-1 first/);
  });

  // Revert / fail
  it('should ask for a revert by hand when the lower change was merged as several commits', async () => {
    const fx = await opened(), { number } = fx.pull('loop/add', { [fx.alpha]: CUT }), sha = fx.again(number, { [fx.alpha]: ADD });
    for (const args of [['try', '--commit', sha], ['final', '--commit', sha], ['post', '--pr', String(number)]]) expectCode(await fx.gate(...args), 0);
    fx.merge(number, { isRebase: true });
    rmSync(fx.cache, { recursive: true }); // here the commit on main has the sha of the pull request, on GitHub it does not
    spoilNext(fx);
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.state, r.out.branch], [0, 'reverted', undefined]);
    assert.match(r.out.reason, /is not one commit .*by hand/);
    refused(await fx.gate('start'), /main still has loop change #1, .*by hand/);
    fx.onMain({ 'rules/r.md': 'Another rule text.\n' });
    refused(await fx.gate('start'), /main still has loop change #1, .*by hand/);
    fx.onMain({ [fx.alpha]: t => t.replace('Say alpha-four.\n', '') });
    assert.equal((await fx.gate('start')).out.round, 3);
  });

  // Revert / edge
  it('should say unknown and pay nothing when the model is not the one of the posted result', async () => {
    const { fx } = await mergedRound(), file = 'tools/exam/settings.json', calls = fx.calls().length;
    fx.onMainAndHere({ [file]: { ...json(join(fx.repo, file)), model: 'fake-model-2' } });
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.recheck.result, r.out.spentUsd, fx.calls().length], [0, 'unknown', 0, calls]);
  });
});
