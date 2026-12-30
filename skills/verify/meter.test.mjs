// Unit (ADR 0052): how the meter reads the times of the shell and the list of ps, and how often it reads the memory.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpuOf, groupMb, memoryWatch } from './meter.mjs';

// Measure / happy
test('should add the minutes and seconds of the children when the shell wrote its times', () => {
  assert.equal(cpuOf('9m9.000s 9m9.000s\n1m2.500s 2m0.250s\n'), 182750);
});

// Measure / fail
test('should give no time when the line of the children is not there', () => {
  assert.equal(cpuOf(''), undefined);
  assert.equal(cpuOf('0m0.100s 0m0.200s'), undefined);
});

// Measure / edge
test('should add only the processes of the given groups when ps lists others', () => {
  assert.equal(groupMb('  5 2048\n  6 1024\n 70 999999\n', new Set([5, 6])), 3);
});

// Measure / happy
test('should read the memory at once and then after 5, 10, 20, 40 and at most 50 ms when it watches a process', async t => {
  const child = spawn('sleep', ['60'], { detached: true, stdio: 'ignore' }), waits = [], real = setTimeout;
  t.after(() => process.kill(-child.pid));
  await new Promise((started, failed) => { child.once('spawn', started); child.once('error', failed); });
  let six;
  const seen = new Promise(done => { six = done; });
  t.mock.method(globalThis, 'setTimeout', (done, ms) => { waits.push(ms); if (waits.length === 6) six(); return real(done, 0); });
  const watch = memoryWatch();
  watch.groups.add(child.pid);
  await seen;
  const peak = await watch.stop();
  assert.deepEqual(waits.slice(0, 6), [5, 10, 20, 40, 50, 50]);
  assert.ok(peak > 0 && peak < 50, `${peak} MB`);
});
