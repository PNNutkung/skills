// End-to-end tests of gate.mjs: the one hidden exam of a round, and what makes a commit or a folder unfit for it (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-hidden.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, CUT, FULL_USD, PRACTICE_USD, SPOIL, gateFixture, near, opened, plugin, refused } from './fixtures/gate-testkit.mjs';
import { TESTS_AT_ONCE, dirOf, expectCode, git, json, put } from './fixtures/testkit.mjs';

describe('the hidden exam of a round', { concurrency: TESTS_AT_ONCE }, () => {
  // HidOnce / fail
  it('should refuse the hidden exam when another candidate of the round already took it', async () => {
    const fx = await opened(), one = fx.pull('loop/one', { [fx.alpha]: ADD }), two = fx.pull('loop/two', { [fx.alpha]: t => ADD(CUT(t)) });
    refused(await fx.gate('final', '--commit', one.sha), /no practice result/);
    for (const { sha } of [one, two]) expectCode(await fx.gate('try', '--commit', sha), 0);
    expectCode(await fx.gate('final', '--commit', one.sha), 0);
    const calls = fx.calls().length;
    refused(await fx.gate('final', '--commit', two.sha), new RegExp(`${one.sha.slice(0, 12)} already took the hidden exam`));
    const again = await fx.gate('final', '--commit', one.sha);
    expectCode(again, 0);
    assert.equal(again.out.verdict.kind, 'add');
    assert.equal(fx.calls().length, calls);
  });

  // HidOnce / fail
  it('should refuse a commit when an earlier round examined it', async () => {
    const fx = await opened(), spoil = fx.pull('loop/spoil', { [fx.alpha]: SPOIL });
    expectCode(await fx.gate('try', '--commit', spoil.sha), 0);
    refused(await fx.gate('final', '--commit', spoil.sha), /scores lower/);
    expectCode(await fx.gate('end'), 0);
    fx.close(spoil.number);
    expectCode(await fx.gate('start'), 0);
    const calls = fx.calls().length;
    for (const command of ['try', 'final']) refused(await fx.gate(command, '--commit', spoil.sha), /was examined in round 1: a new try needs a new text/);
    assert.equal(fx.calls().length, calls);
  });

  // PageAfter / edge
  it('should refuse the same text when only a work note came after the commit of an earlier round', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    expectCode(await fx.gate('end'), 0);
    fx.close(number);
    expectCode(await fx.gate('start'), 0);
    const from = fx.calls().length, note = fx.again(number, { 'docs/wiki/log/n.md': 'x\n' });
    refused(await fx.gate('try', '--commit', note), /was examined in round 1: a new try needs a new text/);
    assert.equal(fx.calls().length, from);
  });

  // HidOnce / edge
  it('should refuse the same text in the same round and take the first commit again when a new commit changes only other files', async () => {
    const fx = await opened(), { sha, number } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    const from = fx.calls().length, bumped = fx.again(number, plugin('0.0.2'));
    refused(await fx.gate('try', '--commit', bumped), /was examined in round 1: a new try needs a new text/);
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.equal(fx.calls().length, from);
  });

  // HidOnce / happy
  it('should examine an old text again when its practice cases changed on main', async () => {
    const fx = await opened(), first = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', first.sha), 0);
    expectCode(await fx.gate('end'), 0);
    fx.close(first.number);
    fx.onMainAndHere({ 'evals/alpha/one/prompt.md': t => `${t}Other words.\n` });
    expectCode(await fx.gate('start'), 0);
    const { sha } = fx.pull('loop/next', { [fx.alpha]: ADD });
    const r = await fx.gate('try', '--commit', sha);
    assert.doesNotMatch(r.all, /was examined in round/);
    refused(r, /baseline/);
  });

  // HidOnce / edge
  it('should keep the practice scores of the try and count the whole price when the container was lost before the hidden exam', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    rmSync(fx.cache, { recursive: true });
    put(join(fx.base, 'fake', 'calls.jsonl'), ''); // the fake answers `flaky` only the first time it sees a case
    fx.control({ flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    const r = await fx.gate('final', '--commit', sha);
    expectCode(r, 0);
    assert.equal(fx.round(1).result.after.skills.alpha.practice.cases.one, 1, 'a second draw does not count');
    near(r.out.spentUsd, PRACTICE_USD + FULL_USD);
  });

  // HidOnce / edge
  it('should reserve the practice runs too when they are gone, also after a hidden exam that broke off', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    rmSync(fx.cache, { recursive: true });
    fx.control({ crash: 9 });
    const spent = () => fx.round(1).spentUsd, costs = [];
    for (let i = 0; i < 2; i++) { const before = spent(); expectCode(await fx.gate('final', '--commit', sha), 3); costs.push(spent() - before); }
    for (const cost of costs) near(cost, 2 * FULL_USD);
  });

  // HidOnce / edge
  it('should refuse to start when the exam of the folder is not the one of main or the hidden folder cannot be used', async () => {
    const fx = await gateFixture(), settings = join(fx.repo, 'tools', 'exam', 'settings.json');
    const bad = async reason => { const r = await fx.gate('start'); expectCode(r, 2); assert.match(r.out.reason, reason); };
    put(join(fx.repo, 'evals', 'alpha', 'extra', 'prompt.md'), 'x');
    await bad(/not the one of main/);
    rmSync(join(fx.repo, 'evals', 'alpha', 'extra'), { recursive: true });
    put(settings, { ...json(settings), loop: { linesMax: 999, candidatesMax: 99, costMaxUsd: 999 } });
    await bad(/not the one of main/);
    git(fx.repo, 'checkout', '-q', '--', 'tools');
    git(fx.hidden, 'branch', '--unset-upstream');
    await bad(/no remote branch/);
    const mark = value => git(fx.repo, 'config', 'branch.exam/work.examHidden', value);
    mark(fx.base);
    await bad(/not a git repo/);
    mark(fx.dev);
    await bad(/no cases\/ folder/);
    for (const args of [['branch.exam/work.exam', 'cases'], ['--unset', 'branch.exam/work.exam']]) {
      git(fx.repo, 'config', ...args);
      await bad(/open the exam on this branch first/);
    }
  });

  // HidOnce / edge
  it('should take the scores of the new exam when Claude Code changed after the practice exam', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    fx.control({ version: '2.2.0 (Claude Code)', result: { claudeVersion: '2.2.0' } });
    expectCode(await fx.gate('final', '--commit', sha), 3); // the runs of the old version are dropped, so practice runs are missing
    put(join(fx.base, 'fake', 'calls.jsonl'), ''); // the fake answers `flaky` only the first time it sees a case
    fx.control({ version: '2.2.0 (Claude Code)', result: { claudeVersion: '2.2.0' }, flaky: { [dirOf('practice', 'alpha/one')]: [0, 0, 0] } });
    refused(await fx.gate('final', '--commit', sha), /alpha scores lower \(failed: one\)/);
    const { before, after } = fx.round(1).result;
    assert.deepEqual([before.claudeVersion, after.claudeVersion, after.skills.alpha.practice.cases.one], ['2.2.0', '2.2.0', 0]);
  });

  // Ledger / fail
  it('should exit 3 with only the name of the error when the rounds cannot be read', async () => {
    const fx = await gateFixture();
    put(join(fx.hidden, 'rounds'), 'a file');
    git(fx.hidden, 'add', '-A');
    git(fx.hidden, 'commit', '-q', '-m', 'rounds');
    const r = await fx.gate('start');
    expectCode(r, 3);
    assert.equal(r.out.reason, 'unexpected Error ENOTDIR');
  });
});
