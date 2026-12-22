// Unit: the baseline of a numeric expect (ADR 0032 A6, A9, A20): a plan number, or a command read with the same from, tried up to 3 times.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TRIES_MAX, baselineLine, readBaseline } from './baseline.mjs';

const CMD = 'node source.mjs --count';
const spec = baseline => ({ from: '/nodes: ([\\d,]+)/', dropMaxPercent: 5, baseline, why: 'the merge keeps every source node' });
/** A runner that answers each call with the next scripted result and records what it was asked. */
function scripted(...results) {
  const calls = [];
  const run = async (cmd, opts) => { calls.push({ cmd, opts }); return { timedOut: false, seconds: 5, ...results[Math.min(calls.length - 1, results.length - 1)] }; };
  return { run, calls };
}
const ok = n => ({ code: 0, output: `nodes: ${n}\n` });

describe('read the baseline', () => {
  // Baseline / happy
  it('should read the last match of from in the command output when the baseline is a command', async () => {
    const r = scripted({ code: 0, output: 'nodes: 10\nnodes: 6,348\n' });
    const b = await readBaseline(spec({ run: CMD }), { run: r.run, cwd: '/repo', env: { A: '1' }, timeoutSec: 7 });
    assert.deepEqual(b, { value: 6348, tries: [{ exit: 0, timedOut: false, text: '6,348' }] });
    assert.deepEqual(r.calls, [{ cmd: CMD, opts: { cwd: '/repo', env: { A: '1' }, timeoutSec: 7 } }]);
  });

  // Baseline / fail
  it('should fail with the not a number text when the command prints a match that is not a number', async () => {
    const r = scripted({ code: 0, output: 'nodes: 1,2\n' });
    const b = await readBaseline({ ...spec({ run: CMD }), from: '/nodes: (\\S+)/' }, { run: r.run });
    assert.deepEqual(b, { error: '"1,2" is not a number', tries: [{ exit: 0, timedOut: false, text: '1,2' }] });
    assert.equal(r.calls.length, 1);
  });

  // Baseline / fail
  it('should fail and try once when the command prints a longer number than from captures', async () => {
    const r = scripted(ok('6,348'));
    const b = await readBaseline({ ...spec({ run: CMD }), from: '/nodes: (\\d+)/' }, { run: r.run });
    assert.equal(b.error, 'captured "6" is only a part of "6,348": make from capture the whole number');
    assert.equal(r.calls.length, 1);
  });

  // Baseline / edge
  it('should take a plan number as it is and run nothing when the baseline is a number', async () => {
    const r = scripted(ok(1));
    assert.deepEqual(await readBaseline(spec(6348), { run: r.run }), { value: 6348, tries: [] });
    assert.deepEqual(await readBaseline(spec(undefined), { run: r.run }), { error: 'no baseline', tries: [] });
    assert.equal(r.calls.length, 0);
  });
});

describe('retry the baseline command', () => {
  // Retry / happy
  it('should try again and list every try when a try exits non-zero, times out or has no match', async () => {
    const r = scripted({ code: 1, output: 'nodes: 5 (stale)' }, { code: null, timedOut: true, output: '' }, ok('6,348'));
    const b = await readBaseline(spec({ run: CMD }), { run: r.run });
    assert.equal(b.value, 6348);
    assert.deepEqual(b.tries[0], { exit: 1, timedOut: false, text: null });
    assert.equal(r.calls.length, TRIES_MAX);
    assert.equal(baselineLine(b), 'baseline: try 1 exit 1; try 2 timeout; try 3 6,348');
    const m = scripted({ code: 0, output: 'starting' }, ok(7));
    assert.equal(baselineLine(await readBaseline(spec({ run: CMD }), { run: m.run })), 'baseline: try 1 no match; try 2 7');
  });

  // Retry / fail
  it('should fail after 3 tries and name the last problem when every try fails', async () => {
    const r = scripted({ code: 2, output: 'no db' });
    const b = await readBaseline(spec({ run: CMD }), { run: r.run });
    assert.equal(r.calls.length, TRIES_MAX);
    assert.equal(b.error, `exit 2 (${TRIES_MAX} tries)`);
    assert.equal(b.tries.length, TRIES_MAX);
    assert.equal(baselineLine(b), 'baseline: try 1 exit 2; try 2 exit 2; try 3 exit 2');
    const t = scripted({ code: null, timedOut: true, output: '' }, { code: 0, output: 'nothing' });
    const tb = await readBaseline(spec({ run: CMD }), { run: t.run });
    assert.equal(tb.error, `no match for ${spec().from} (3 tries)`);
  });

  // Retry / edge
  it('should not try again when the baseline is 0 or not a number, since the next try gives the same', async () => {
    const zero = scripted(ok(0), ok(5));
    assert.deepEqual(await readBaseline(spec({ run: CMD }), { run: zero.run }), { value: 0, tries: [{ exit: 0, timedOut: false, text: '0' }] });
    assert.equal(zero.calls.length, 1);
    const junk = scripted({ code: 0, output: 'nodes: 12,34' }, ok(5));
    const j = await readBaseline({ ...spec({ run: CMD }), from: '/nodes: ([\\d,]+)/' }, { run: junk.run });
    assert.equal(junk.calls.length, 1);
    assert.equal(baselineLine(j), 'baseline: try 1 "12,34" is not a number');
    const spawnErr = scripted({ code: null, output: 'spawn bash ENOENT' }, ok(3));
    assert.equal(baselineLine(await readBaseline(spec({ run: CMD }), { run: spawnErr.run })), 'baseline: try 1 exit null; try 2 3');
  });

  // BaseFail / edge
  it('should name the plan value when the baseline line is for a plan number', () => {
    assert.equal(baselineLine({ value: 6348, tries: [] }), 'baseline: 6,348 (plan)');
    assert.equal(baselineLine({ error: 'no baseline', tries: [] }), 'baseline: no baseline');
    assert.equal(baselineLine({ value: 5 }), 'baseline: 5 (plan)');
    assert.equal(baselineLine(undefined), 'baseline: undefined (plan)');
  });
});

describe('the default runner', () => {
  // BaseTime / edge
  it('should run the real command in the given folder when no runner is passed', async () => {
    const b = await readBaseline(spec({ run: 'echo "nodes: $((6000 + 348))"' }), { cwd: process.cwd(), env: { PATH: process.env.PATH } });
    assert.equal(b.value, 6348);
  });
});
