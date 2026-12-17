// The fixed-wait ratchet (ADR 0030 Ratchet, TestWaits): .ratchet.json counts lines in *.test.mjs that wait a fixed time for a state
// (setTimeout(r, N), setTimeout(() => r(), N), await setTimeout(N) or sleep(N) with N >= 10 and no while ( or for ( on the line), and the count can only go down. The 3 fixed waits for a state in
// skills/test-quality now poll the state, so those files count 0.
//   node --test rules/checks/fixed-wait.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const json = f => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const ratchet = json('.ratchet.json');
const pattern = ratchet.patterns['fixed-wait-in-tests'];
const re = () => new RegExp(pattern.regex, pattern.flags ?? '');
const counted = line => re().test(line);
const countIn = file => readFileSync(join(ROOT, file), 'utf8').split('\n').filter(counted).length;

// Ratchet / happy
// it checks the ratchet pattern and rule files, which are repo data, not a module the test imports
// allow: Blank Ratchet
test('should count a line when it waits a fixed 10 ms or more with setTimeout or sleep', () => {
  for (const line of ['await new Promise(r => setTimeout(r, 200));', 'await new Promise(resolve => setTimeout(resolve, 10))', '  await sleep(1500);', 'setTimeout(done, 30);'])
    assert.equal(counted(line), true, line);
  assert.equal(pattern.glob, '**/*.test.mjs');
});

// Ratchet / fail
// it checks the ratchet pattern, which is repo data, not a module the test imports
// allow: Blank Ratchet
test('should not count a line when it polls in a while or for loop or waits under 10 ms', () => {
  for (const line of ['while (!ready()) await new Promise(r => setTimeout(r, 20));', 'for (;;) { if (x()) break; await new Promise(r => setTimeout(r, 50)); }',
    'await new Promise(r => setTimeout(r, 5));', 'await sleep(0);', 'setTimeout(r, 9)', 'clearTimeout(t);', "spawnSync('sleep', ['30'])", 'const t = setTimeout(() => kill(), 1000);'])
    assert.equal(counted(line), false, line);
});

// Ratchet / edge
// it checks the ratchet pattern, which is repo data, not a module the test imports
// allow: Blank Ratchet
test('should count a line when a comment says wait for or the wait is await setTimeout(N) or setTimeout(() => r(), N)', () => {
  // the samples stay on the `for (` line: on a line of their own they would count in this file
  for (const line of ['await new Promise(r => setTimeout(r, 100)); // wait for the server', '  await setTimeout(50);', "await timers.setTimeout(20, 'x');", 'await new Promise(r => setTimeout(() => r(), 30));', 'await new Promise(resolve => setTimeout(() => resolve(), 10)); // for the log']) assert.equal(counted(line), true, line);
  for (const line of ['await setTimeout(5);', 'for await (const x of it) await sleep(20);', 'while(!ok()) await setTimeout(20);', 'setTimeout(() => r(), 9)'])
    assert.equal(counted(line), false, line);
});

// Ratchet / edge
// it checks the ratchet baseline against the test files, which are repo data, not a module the test imports
// allow: Blank Ratchet
test('should keep a baseline per file that is never below what the files hold when the ratchet checks the repo', () => {
  const base = ratchet.rules['fixed-wait-in-tests'];
  assert.ok(base && typeof base === 'object');
  for (const [file, n] of Object.entries(base)) assert.equal(countIn(file), n, file);
});

// Ratchet / happy
// it checks the ratchet pattern and rule files, which are repo data, not a module the test imports
// allow: Blank Ratchet
test('should mark flaky-tests/poll-start partial with the ratchet and no-sleep-wait enforced by the hook when enforcers.json lists them', () => {
  const enf = json('rules/enforcers.json');
  assert.equal(enf['flaky-tests/poll-start'].status, 'partial');
  assert.deepEqual(enf['flaky-tests/poll-start'].enforcers, ['ratchet:fixed-wait-in-tests']);
  assert.equal(enf['tool-discipline/no-sleep-wait'].status, 'enforced');
  assert.deepEqual(enf['tool-discipline/no-sleep-wait'].enforcers, ['hooks/wait-guard.mjs']);
  assert.match(readFileSync(join(ROOT, 'rules', 'tool-discipline.md'), 'utf8'), /wait-for\.mjs.*Monitor.*<!-- rule: tool-discipline\/no-sleep-wait -->/);
});

// TestWaits / happy
// it reads the test files the DoD item names, which are repo data, not a module the test imports
// allow: Blank TestWaits
test('should hold no fixed wait for a state when the test-quality blank and kill tests wait', () => {
  for (const file of ['skills/test-quality/blank.test.mjs', 'skills/test-quality/kill.test.mjs']) assert.equal(countIn(file), 0, file);
});

// TestWaits / edge
// it reads the test files the DoD item names, which are repo data, not a module the test imports
// allow: Blank TestWaits
test('should keep the slow-child and timing sleeps when only the waits for a state change', () => {
  assert.match(readFileSync(join(ROOT, 'skills/test-quality/blank.test.mjs'), 'utf8'), /runShell\('sleep 4 & sleep 4; wait'/);
  assert.match(readFileSync(join(ROOT, 'skills/verify/runner.test.mjs'), 'utf8'), /sleep 30/);
});
