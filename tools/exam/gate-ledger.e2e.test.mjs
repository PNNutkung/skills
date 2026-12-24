// End-to-end tests of the round commands of gate.mjs: the round file, one round at a time, and the cap (ADR 0036). Git is real; `claude` and `gh` are fakes.
// Run: node --test tools/exam/gate-ledger.e2e.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { capNow } from './change.mjs';
import { ADD, CUT, PRACTICE_USD, gateFixture } from './fixtures/gate-testkit.mjs';
import { SETTINGS, expectCode, git, json, put } from './fixtures/testkit.mjs';

const near = (got, want, label) => assert.ok(Math.abs(got - want) < 1e-6, `${label ?? 'cost'}: got ${got}, want ${want}`);
const refused = (r, reason) => { expectCode(r, 1); assert.equal(r.out.ok, false); assert.match(r.out.reasons.join('\n'), reason); };
/** A fixture with an open round. */
async function opened(options) {
  const fx = await gateFixture(options);
  expectCode(await fx.gate('start'), 0);
  return fx;
}

describe('gate memory of a round', { concurrency: true }, () => {
  // Ledger / happy
  it('should go on with the cost and the candidates of the pushed round when the container is new', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.deepEqual(fx.remoteRound(1), fx.round(1));
    near(fx.remoteRound(1).spentUsd, PRACTICE_USD);
    const log = git(fx.hidden, 'log', '--format=%s').split('\n');
    assert.deepEqual(log.slice(0, 3), [`Round 1: practice result of ${sha.slice(0, 12)}`, `Round 1: start practice exam of ${sha.slice(0, 12)}`, 'Round 1: open']);
    rmSync(fx.cache, { recursive: true });
    const again = await fx.gate('start');
    expectCode(again, 0);
    assert.deepEqual([again.out.round, again.out.resumed, again.out.spentUsd], [1, true, fx.round(1).spentUsd]);
    const calls = fx.calls().length;
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.equal(fx.calls().length, calls, 'the result of a candidate is in the round');
  });

  // Ledger / fail
  it('should stop when the round file is broken, the folder has changes or another session wrote there', async () => {
    const fx = await opened(), file = join(fx.hidden, 'rounds', '1.json'), good = fx.round(1), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    const save = text => { put(file, text); git(fx.hidden, 'commit', '-qam', 'x'); };
    put(join(fx.hidden, 'note.txt'), 'x');
    refused(await fx.gate('start'), /has other changes/);
    rmSync(join(fx.hidden, 'note.txt'));
    for (const text of ['{', { ...good, spentUsd: null }, { ...good, id: 2 }, { ...good, state: 'x' }, { ...good, hiddenCommit: 'x' }, { ...good, candidates: [{}] }, { ...good, version: 2 }]) {
      save(text);
      for (const args of [['start'], ['try', '--commit', sha]]) refused(await fx.gate(...args), /rounds\/1\.json is broken/);
    }
    save(good);
    git(fx.hidden, 'push', '-q');
    git(fx.base, 'clone', '-q', join(fx.base, 'exam.git'), 'other');
    git(join(fx.base, 'other'), '-c', 'user.name=o', '-c', 'user.email=o@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'other session');
    git(join(fx.base, 'other'), 'push', '-q');
    refused(await fx.gate('try', '--commit', sha), /behind its remote/);
    assert.deepEqual(fx.calls().length, fx.calls().filter(c => c.dirs.length > 4).length, 'only the baseline called the model');
  });

  // Ledger / edge
  it('should count the reserved money as spent when a session was lost in an exam', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.control({ crash: 9 });
    const r = await fx.gate('try', '--commit', sha);
    expectCode(r, 3);
    near(fx.round(1).spentUsd, 2 * PRACTICE_USD, 'a call with no cost counts as the estimate');
    assert.equal(fx.round(1).candidates.length, 1);
    put(join(fx.hidden, 'rounds', '1.json'), { ...fx.round(1), spentUsd: 1, reservedUsd: 0.5 });
    git(fx.hidden, 'commit', '-qam', 'lost');
    fx.control({});
    const again = await fx.gate('start');
    assert.deepEqual([again.out.spentUsd, fx.remoteRound(1).reservedUsd], [1.5, 0]);
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.equal(fx.round(1).candidates.length, 1, 'the same candidate goes on');
  });

  // Ledger / edge
  it('should take the step back when the remote refuses its push', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), head = git(fx.hidden, 'rev-parse', 'HEAD'), calls = fx.calls().length;
    put(join(fx.base, 'exam.git', 'hooks', 'pre-receive'), '#!/bin/sh\nexit 1\n');
    git(fx.base, '-C', 'exam.git', 'config', 'core.hooksPath', 'hooks');
    chmodSync(join(fx.base, 'exam.git', 'hooks', 'pre-receive'), 0o755);
    refused(await fx.gate('try', '--commit', sha), /remote refused round 1/);
    assert.deepEqual([git(fx.hidden, 'rev-parse', 'HEAD'), git(fx.hidden, 'status', '--porcelain'), fx.calls().length], [head, '', calls]);
  });

  // Ledger / fail
  it('should count the estimate and keep a readable round when the result of claude has no price or no cases', async () => {
    for (const result of [{ costUsd: null }, { cases: null }]) {
      const fx = await opened({ settings: { loop: { ...SETTINGS.loop, candidatesMax: 1 } } }), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
      fx.control({ result });
      expectCode(await fx.gate('try', '--commit', sha), 3);
      near(fx.round(1).spentUsd, 2 * PRACTICE_USD);
      assert.equal(fx.round(1).reservedUsd, 0);
      fx.control({});
      expectCode(await fx.gate('try', '--commit', sha), 0);
    }
  });

  // Ledger / edge
  it('should count nothing and wait when another gate command or another exam runs', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD }), held = { pid: process.pid, at: Date.now() };
    const gateLock = join(fx.hidden, '.git', 'exam-gate.lock'), examLock = join(fx.cache, 'run.lock');
    put(gateLock, held);
    const busy = await fx.gate('try', '--commit', sha);
    expectCode(busy, 3);
    assert.match(busy.out.reason, new RegExp(`another gate command is running \\(process ${process.pid}\\)`));
    rmSync(gateLock);
    put(examLock, held);
    expectCode(await fx.gate('try', '--commit', sha), 3);
    assert.equal(fx.round(1).spentUsd, 0);
    rmSync(examLock);
    expectCode(await fx.gate('try', '--commit', sha), 0);
    assert.equal(existsSync(gateLock), false);
  });

  // Ledger / fail
  it('should exit 2 and count nothing when the claude program is missing or has no version', async () => {
    const fx = await opened(), { sha } = fx.pull('loop/add', { [fx.alpha]: ADD });
    fx.control({ version: 'dev' });
    const bin = join(fx.base, 'only-node'); // node for the fake gh, no claude
    mkdirSync(bin);
    symlinkSync(process.execPath, join(bin, 'node'));
    for (const r of [await fx.gate('try', '--commit', sha), await fx.gateWith({ EXAM_CLAUDE_BIN: '', PATH: `${bin}:/usr/bin:/bin` }, 'try', '--commit', sha)]) {
      expectCode(r, 2);
      assert.match(r.out.reason, /gave no version/);
    }
    assert.equal(fx.round(1).spentUsd, 0);
  });

  // OneRound / fail
  it('should not open a round when a loop pull request is open, and name it', async () => {
    const fx = await gateFixture(), { number } = fx.pull('loop/open', { [fx.alpha]: ADD });
    refused(await fx.gate('start'), new RegExp(`#${number} is still open`));
    assert.equal(existsSync(join(fx.hidden, 'rounds')), false);
    refused(await fx.gate('end'), /no round is open/);
    refused(await fx.gate('try', '--commit', 'HEAD'), /no round is open/);
  });

  // OneRound / happy
  it('should open the next round when the last one ended', async () => {
    const fx = await opened();
    expectCode(await fx.gate('end'), 0);
    assert.equal(fx.round(1).state, 'ended');
    const r = await fx.gate('start');
    assert.deepEqual([r.code, r.out.round, r.out.resumed, r.out.recheck], [0, 2, false, null]);
  });

  // OneRound / edge
  it('should open a round when the open pull requests are of a fork, another branch or its own round', async () => {
    const fx = await gateFixture();
    fx.pull('loop/fork', { [fx.alpha]: ADD }, { full_name: 'other/skills' });
    fx.pull('topic/x', { [fx.alpha]: ADD });
    expectCode(await fx.gate('start'), 0);
    fx.pull('loop/mine', { [fx.alpha]: ADD });
    assert.deepEqual([(await fx.gate('start')).out.resumed, fx.round(1).state], [true, 'open']);
  });

  // Cap / edge
  it('should take the raised cap when it reached main by a merge commit after a cut', async () => {
    const fx = await opened({ settings: { textCapBytes: 5000 } });
    git(fx.dev, 'fetch', '-q');
    const raise = fx.pull('exam/raise', { 'tools/exam/settings.json': t => t.replace('5000', '6000') });
    fx.merge(fx.pull('loop/cut', { [fx.alpha]: CUT }).number);
    assert.ok(capNow(fx.dev, { textCapBytes: 5000 }, [fx.gh().pulls[1].merge_commit_sha]) < 5000);
    fx.merge(raise.number, { isSquash: false });
    assert.equal(capNow(fx.dev, { textCapBytes: 6000 }, [fx.gh().pulls[1].merge_commit_sha]), 6000);
  });

  // Cap / fail
  it('should lower the cap when a cut was merged, and refuse a change over it', async () => {
    const size = text => Buffer.byteLength(text), probe = await gateFixture();
    const main = ['skills/alpha/SKILL.md', 'skills/beta/SKILL.md', 'rules/r.md'].reduce((n, f) => n + size(`${git(probe.repo, 'show', `HEAD:${f}`)}\n`), 0);
    const fx = await opened({ settings: { textCapBytes: main + 20 } });
    const fits = fx.pull('loop/fits', { [fx.alpha]: ADD });
    expectCode(await fx.gate('try', '--commit', fits.sha), 0);
    fx.merge(fx.pull('loop/cut', { [fx.alpha]: CUT }).number);
    const cut = main - 'Filler text that no case asks for.\n'.length, late = fx.pull('loop/late', { [fx.alpha]: ADD });
    refused(await fx.gate('try', '--commit', late.sha), new RegExp(`would have ${cut + 'Say alpha-four.\n'.length} bytes, the cap is ${cut}`));
    fx.onMainAndHere({ 'tools/exam/settings.json': t => t.replace(/"textCapBytes": \d+/, `"textCapBytes": ${main}`) });
    const calls = fx.calls().length;
    expectCode(await fx.gate('try', '--commit', late.sha), 0);
    assert.ok(fx.calls().length > calls);
  });
});
