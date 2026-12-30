// Integration (ADR 0052): the two rounds of a slower time, with set times in place of a real clock, so the load of the machine changes nothing.
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runProfile } from './profile.mjs';

const base = mkdtempSync(join(tmpdir(), 'verify-rounds-'));
after(() => rmSync(base, { recursive: true, force: true }));
const repo = join(base, 'repo');
mkdirSync(repo);
for (const args of [['init', '-q', '-b', 'main'], ['commit', '-q', '--allow-empty', '-m', 'init'], ['checkout', '-qb', 'feat'], ['commit', '-q', '--allow-empty', '-m', 'step']]) {
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...args], { cwd: repo, stdio: 'pipe' });
}
let made = 0;
const folder = () => { const d = join(base, `d${made++}`); mkdirSync(d); return d; };
const entry = (run, more = {}) => ({ id: 'AC1', kind: 'run', run, expect: 'ok', ...more });
const opts = () => ({ repo, runDir: folder(), env: { PATH: process.env.PATH, HOME: base }, timeoutSec: 20, runsMin: 4, pMax: 0.05 });

describe('the rounds of a profile', () => {
  /** A meter with set times. times: { old, now }, one for each run (the last one stays); a text is a failed run. -> { read, used }. */
  const clock = times => {
    const used = { old: 0, now: 0 };
    return { used, read: async (_, { cwd }) => {
      const side = cwd === repo ? 'now' : 'old', t = times[side][Math.min(used[side]++, times[side].length - 1)];
      return typeof t === 'string' ? { code: 1, output: t } : { code: 0, output: 'ok', ms: t, cpuMs: t, peakMb: t };
    } };
  };
  const timed = async times => {
    const c = clock(times);
    return { r: await runProfile(entry('echo ok'), { ...opts(), read: c.read }), used: c.used };
  };

  // Slower / edge
  test('should pass and show the first round when the command was slower only in that round', async () => {
    const { r, used } = await timed({ old: [100], now: [700, 700, 700, 700, 700, 110] });
    assert.deepEqual(r, { pass: true, why: [], extra: ['profile: time 100 ms -> 110 ms (slower, but within the limit); cpu 100 ms -> 110 ms; memory 100 MB -> 110 MB; 4 + 4 runs', 'first round: slower: 100 ms before, 700 ms now'] });
    assert.deepEqual(used, { old: 9, now: 9 });
  });

  // Slower / happy
  test('should fail with the times of the second round when both rounds are slower', async () => {
    const { r } = await timed({ old: [100, 100, 100, 100, 100, 200], now: [700, 700, 700, 700, 700, 900] });
    assert.deepEqual([r.pass, r.why], [false, ['slower: 200 ms before, 900 ms now']]);
    assert.match(r.extra[0], /^profile: time 200 ms -> 900 ms \(slower\); cpu 200 ms -> 900 ms; memory 200 MB -> 900 MB; 4 \+ 4 runs$/);
    assert.equal(r.extra[1], 'first round: slower: 100 ms before, 700 ms now');
  });

  // Slower / edge
  test('should run one round when the first round is not slower', async () => {
    const { r, used } = await timed({ old: [100], now: [100] });
    assert.deepEqual([r.pass, r.extra.length, used], [true, 1, { old: 5, now: 5 }]);
  });

  // Slower / fail
  test('should fail with the first round when the old code fails in the second round', async () => {
    const { r } = await timed({ old: [100, 100, 100, 100, 100, 101, 'Error: port in use', 100], now: [700, 700, 700, 700, 700, 710] });
    assert.deepEqual([r.pass, r.why], [false, ['slower: 100 ms before, 700 ms now']]);
    assert.match(r.extra[0], /^profile: time 100 ms -> 700 ms \(slower\); cpu 100 ms -> 700 ms; memory 100 MB -> 700 MB; 4 \+ 4 runs$/);
    assert.deepEqual(r.extra.slice(1, 3), ['first round: slower: 100 ms before, 700 ms now', 'second round: not measured, so the first one counts: Error: port in use']);
  });

  // Slower / fail
  test('should run no second round when a side fails in the first round', async () => {
    const now = await timed({ old: [100], now: [700, 700, 700, 700, 'Error: disk full', 700] });
    assert.deepEqual([now.r.pass, now.used], [false, { old: 5, now: 5 }]);
    assert.match(now.r.why[0], /Error: disk full \(1 of 5 runs\)/);
    const old = await timed({ old: [100, 100, 100, 100, 'Error: disk full'], now: [700] });
    assert.deepEqual([old.r.pass, old.r.extra.at(-1), old.used], [true, 'before: none (Error: disk full)', { old: 5, now: 5 }]);
  });

  // Slower / fail
  test('should count the runs of both rounds when this code fails in the second round', async () => {
    const { r } = await timed({ old: [100], now: [700, 700, 700, 700, 700, 'Error: no more room', 700] });
    assert.match(r.why[0], /the command fails when it runs again: Error: no more room \(1 of 9 runs\)/);
  });

  // Slower / edge
  test('should pass with the answer of the user when both rounds are slower and the user accepted it', async () => {
    const { read } = clock({ old: [100], now: [700] });
    const r = await runProfile(entry('echo ok', { accept: { slower: 'A7' } }), { ...opts(), read });
    assert.deepEqual([r.pass, r.why, r.extra.at(-1)], [true, [], 'slower accepted: A7']);
  });

  // Measure / edge
  test('should measure the old code when prepare works, and give its message when its warm-up fails', async () => {
    const ready = await runProfile(entry('echo ok', { profile: { prepare: 'echo ready' } }), { ...opts(), read: clock({ old: [100], now: [100] }).read });
    assert.match(ready.extra[0], /^profile: time 100 ms -> 100 ms /);
    const cold = await runProfile(entry('echo ok'), { ...opts(), read: clock({ old: ['Error: no such command', 100], now: [100] }).read });
    assert.equal(cold.extra[1], 'before: none (Error: no such command)');
  });

  // Function / edge
  test('should name the functions of this run only when an earlier run left its profiles', async () => {
    const runDir = folder(), left = join(runDir, 'prof-AC1-after');
    mkdirSync(left);
    writeFileSync(join(left, 'old.cpuprofile'), JSON.stringify({ nodes: [{ id: 1, callFrame: { functionName: 'gone', url: 'a' } }], samples: [1], timeDeltas: [9000] }));
    const r = await runProfile(entry('echo ok'), { ...opts(), runDir, read: clock({ old: [100], now: [700] }).read });
    assert.equal(r.extra.at(-1), 'slow functions: none can be named: only a Node command writes them');
  });

  // Function / edge
  test('should fail a slower item when its id holds a slash, so that the folder of its profile has no parent yet', async () => {
    const r = await runProfile({ ...entry('echo ok'), id: 'a/b' }, { ...opts(), read: clock({ old: [100], now: [700] }).read });
    assert.deepEqual([r.pass, r.why], [false, ['slower: 100 ms before, 700 ms now']]);
  });
});
