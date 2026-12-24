// End-to-end tests of gate.mjs start: main still has a change that scored lower (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-lower.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, CUT, mergedRound, opened, refused } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, dirOf, expectCode, git, json, put } from './fixtures/testkit.mjs';

describe('a merged change that scored lower', { concurrency: TESTS_AT_ONCE }, () => {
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
