// Integration: verify.mjs run reads a number baseline command just before the entry, with up to 3 tries (ADR 0032 A6, A7, A9, A20).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { nodes, opened, prints } from './number-fixture.mjs';

describe('the baseline command at run time', () => {
  // BaseTime / happy
  it('should run the baseline command just before the entry command when verify.mjs run runs the entry', async () => {
    const s = await opened(['Merge']);
    const log = join(s.base, 'order.txt');
    s.plan([nodes('Merge', '6,348', { baseline: { run: `echo baseline >> '${log}'; ${prints('nodes: 6,348')}` }, dropMaxPercent: 5 }, { run: `echo entry >> '${log}'; ${prints('nodes: 6,348')}` })]);
    assert.equal((await s.cli(['plan'])).code, 0);
    assert.throws(() => readFileSync(log, 'utf8'), /ENOENT/);
    await s.cli(['run']);
    assert.deepEqual(readFileSync(log, 'utf8').split('\n').filter(Boolean), ['baseline', 'entry']);
  });

  // BaseTime / fail
  it('should read the state before the entry changed it when the entry command does the change and the count', async () => {
    const s = await opened(['Merge']);
    const data = join(s.base, 'count.txt');
    writeFileSync(data, '6348\n');
    const count = `echo "nodes: $(cat '${data}')"`;
    s.plan([nodes('Merge', '', { baseline: { run: count }, dropMaxPercent: 5 }, { run: `echo 587 > '${data}'; ${count}` })]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Merge', why: ['number 587 is 90.75% below baseline 6,348 (drop limit 5%)'] }]);
  });

  // BaseTime / edge
  it('should see the new state in the baseline when the entry runs a second time', async () => {
    const s = await opened(['Merge']);
    const data = join(s.base, 'count.txt');
    writeFileSync(data, '6348\n');
    const count = `echo "nodes: $(cat '${data}')"`;
    s.plan([nodes('Merge', '', { baseline: { run: count }, dropMaxPercent: 5 }, { run: `echo 587 > '${data}'; ${count}` })]);
    await s.cli(['run']);
    const again = await s.cli(['run']);
    assert.equal(again.code, 0, JSON.stringify(again.out));
    assert.match(s.sec('Merge'), /^number: 587; baseline 587; change 0%$/m);
  });

  // Retry / happy
  it('should list every try in the section when the baseline command fails once and then works', async () => {
    const s = await opened(['Merge']);
    const n = join(s.base, 'tries');
    const flaky = `n=$(cat '${n}' 2>/dev/null || echo 0); n=$((n+1)); echo $n > '${n}'; [ $n -ge 2 ] || exit 1; ${prints('nodes: 6,348')}`;
    s.plan([nodes('Merge', '6,348', { baseline: { run: flaky }, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(s.sec('Merge'), /^baseline: try 1 exit 1; try 2 6,348$/m);
  });

  // BaseFail / fail
  it('should fail the item and name the exit when the baseline command fails 3 times', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '6,348', { baseline: { run: 'exit 4' }, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Merge', why: ['baseline: exit 4 (3 tries)'] }]);
    assert.match(s.sec('Merge'), /^baseline: try 1 exit 4; try 2 exit 4; try 3 exit 4$/m);
  });

  // BaseFail / happy
  it('should fail with percent not defined when the baseline command prints 0', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '5', { baseline: { run: prints('nodes: 0') }, riseMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Merge', why: ['baseline is 0: percent not defined'] }]);
    assert.match(s.sec('Merge'), /^baseline: try 1 0$/m);
  });

  // Baseline / happy
  it('should read the last match of the baseline output with the same from when it matches twice', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '6,348', { baseline: { run: `${prints('nodes: 10')}; ${prints('nodes: 6,348')}` }, riseMaxPercent: 0 })]);
    const r = await s.cli(['run']);
    assert.equal(r.code, 0, JSON.stringify(r.out));
    assert.match(s.sec('Merge'), /^number: 6,348; baseline 6,348; change 0%$/m);
  });

  // Baseline / fail
  it('should fail with no match when the baseline output never matches from', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '6,348', { baseline: { run: prints('edges: 9') }, dropMaxPercent: 5 })]);
    const r = await s.cli(['run']);
    assert.deepEqual(r.out.failed, [{ id: 'Merge', why: ['baseline: no match for /nodes: ([\\d,]+)/ (3 tries)'] }]);
  });

  // Baseline / edge
  it('should refuse a baseline that is neither a number nor a command when the plan is checked', async () => {
    const s = await opened(['Merge']);
    s.plan([nodes('Merge', '6,348', { baseline: '6348', dropMaxPercent: 5 })]);
    const r = await s.cli(['plan']);
    assert.deepEqual(r.out.errors, ['Merge: number.baseline must be a finite number or { "run": "<command>" }']);
  });
});

