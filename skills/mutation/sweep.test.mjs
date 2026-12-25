// ADR 0042 Sweep: sweep() with trees and runs made by the test, so each step of the narrowing is seen. A fake run reads the planted file, as a real test would.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { realTemp } from './fixtures/coverage.mjs';
import { plant, rounds, sweep } from './sweep.mjs';

const FILE = 'a.mjs', LINES = 8;
const mutant = (line, id = `m${line}`) => ({ id, file: FILE, line, newLine: id });
const all = Array.from({ length: LINES }, (_, i) => mutant(i + 1));

/** runs sweep() over `mutants`. fails(planted ids, test) -> true when that run fails; verdict(m, test) -> the result of the single run; more: other deps */
async function run(t, mutants, tests, { fails, verdict = (m, name) => (fails([m.id], name) ? 'killed' : 'survived'), ...more }) {
  const root = realTemp(t), open = new Set(), log = { together: [], single: [], tried: [], found: [], rounds: [], done: [] };
  const out = await sweep(mutants.map(m => ({ mutant: m, left: tests })), {
    jobs: 1, sec: () => 1, stopped: () => false,
    newTree: async () => { const dir = mkdtempSync(join(root, 'tree-')); writeFileSync(join(dir, FILE), `${'x\n'.repeat(LINES)}`); open.add(dir); return dir; },
    discard: dir => { open.delete(dir); rmSync(dir, { recursive: true }); },
    runTest: async (dir, name) => {
      const ids = readFileSync(join(dir, FILE), 'utf8').split('\n').filter(l => l.startsWith('m'));
      log.together.push([name, ids.join(' ')]);
      return { exit: fails(ids, name) ? 1 : 0 };
    },
    single: async (dir, m, name) => { log.single.push([name, m.id]); return { result: verdict(m, name), by: name, passed: [name] }; },
    tried: (m, name) => log.tried.push([name, m.id]), testDone: name => log.done.push([name, log.tried.filter(([n]) => n === name).length]), found: (m, v) => log.found.push([v.by, m.id, v.result]), roundDone: list => log.rounds.push(list.map(m => m.id)), ...more,
  });
  assert.equal(open.size, 0, 'each tree is removed');
  return { out, log };
}

// Sweep / happy
test('should narrow a failing test down by halves when it finds one of eight survivors', async t => {
  const { out, log } = await run(t, all, ['T'], { fails: ids => ids.includes('m6') });
  assert.deepEqual(log.together.map(([, ids]) => ids), ['m1 m2 m3 m4 m5 m6 m7 m8', 'm1 m2 m3 m4', 'm5 m6 m7 m8', 'm5 m6', 'm7 m8']);
  assert.deepEqual(log.single, [['T', 'm5'], ['T', 'm6']]);
  assert.deepEqual(log.found, [['T', 'm6', 'killed']]);
  assert.deepEqual(log.tried.map(([, id]) => id).sort(), ['m1', 'm2', 'm3', 'm4', 'm5', 'm7', 'm8']);
  assert.deepEqual(log.rounds, [['m1', 'm2', 'm3', 'm4', 'm5', 'm7', 'm8']]);
  assert.deepEqual(out, { tests: 1, survivors: 8, found: 1 });
});

// Sweep / edge
test('should leave a found mutant out of the later runs when more tests follow', async t => {
  const { log } = await run(t, all.slice(0, 2), ['A', 'B', 'C'], { fails: (ids, name) => name === 'B' && ids.includes('m1') });
  assert.deepEqual(log.together, [['A', 'm1 m2'], ['B', 'm1 m2'], ['C', 'm2']]);
  assert.deepEqual(log.tried, [['A', 'm1'], ['A', 'm2'], ['B', 'm2'], ['C', 'm2']]);
  assert.deepEqual(log.done, [['A', 2], ['B', 1], ['C', 1]], 'each test ends when its survivors have an answer');
});

// Sweep / edge
test('should plant a found mutant no more when two tests run at the same moment', async t => {
  // B runs until A has found m1, and C until D has started: so D gets the worker of B, whose tree still holds m1
  const gate = () => { let open; const wait = new Promise(done => { open = done; }); return { open, wait }; }, found = gate(), last = gate(), log = [];
  const { out } = await run(t, all.slice(0, 2), ['A', 'B', 'C', 'D'], {
    jobs: 2, fails: () => false,
    runTest: async (dir, name) => {
      log.push([name, readFileSync(join(dir, FILE), 'utf8').split('\n').filter(l => l.startsWith('m')).join(' ')]);
      if (name === 'B') await found.wait;
      if (name === 'C') { found.open(); await last.wait; }
      if (name === 'D') last.open();
      return { exit: name === 'A' ? 1 : 0 };
    },
    single: async (dir, m) => ({ result: m.id === 'm1' ? 'killed' : 'survived', by: 'A', passed: ['A'] }),
  });
  assert.deepEqual(log.sort(), [['A', 'm1 m2'], ['B', 'm1 m2'], ['C', 'm2'], ['D', 'm2']]);
  assert.equal(out.found, 1);
});

// Sweep / edge
test('should skip a test when every survivor that it was left out for is found', async t => {
  const { out, log } = await run(t, all.slice(0, 1), ['A', 'B'], { fails: () => true });
  assert.deepEqual(log.together, [['A', 'm1']]);
  assert.deepEqual(out, { tests: 1, survivors: 1, found: 1 });
});

// Sweep / fail
test('should keep the survivor and not mark it as tried when its single run is not conclusive', async t => {
  const { out, log } = await run(t, all.slice(0, 1), ['T'], { fails: () => true, verdict: () => 'inconclusive' });
  assert.deepEqual([log.found, log.tried, out.found], [[], [], 0]);
  assert.deepEqual(log.rounds, [['m1']]);
});

// Sweep / fail
test('should not mark a survivor as tried when its test does not count', async t => {
  const { log } = await run(t, all.slice(0, 1), ['T'], { fails: () => true, single: async () => ({ result: 'survived', passed: [] }) });
  assert.deepEqual([log.tried, log.found, log.rounds], [[], [], [['m1']]]);
});

// Sweep / fail
test('should count a mutant as found when its single run hangs', async t => {
  const { log } = await run(t, all.slice(0, 1), ['T'], { fails: () => true, verdict: () => 'timeout' });
  assert.deepEqual(log.found, [['T', 'm1', 'timeout']]);
});

// Sweep / fail
test('should mark nothing when a run is aborted', async t => {
  for (const abortAt of [1, 2]) { // the run of all, then the run of the first half
    let n = 0;
    const { log } = await run(t, all, ['T'], { fails: () => true, runTest: async () => (++n === abortAt ? { exit: 0, aborted: true } : { exit: 1 }) });
    assert.deepEqual([n, log.single, log.tried, log.found], [abortAt, [], [], []], `abort at run ${abortAt}`);
  }
});

// Sweep / fail
test('should start no more work when the gate is stopped', async t => {
  // stopped after n answers of `stopped`: at the start, before a half, before a single run, between two rounds
  const counts = [];
  for (let after = 0; after < 8; after++) {
    let asked = 0;
    const { log } = await run(t, [...all.slice(0, 4), mutant(1, 'm1b')], ['T'], { fails: () => true, verdict: () => 'survived', stopped: () => asked++ >= after });
    counts.push(log.together.length + log.single.length);
  }
  assert.equal(counts[0], 0);
  assert.deepEqual(counts, [...counts].sort((a, b) => a - b), 'a later stop never does less work');
  assert.ok(counts.at(-1) < 9, String(counts));
  const { log } = await run(t, [...all.slice(0, 4), mutant(1, 'm1b')], ['T'], { fails: () => true, verdict: () => 'survived' });
  assert.equal(log.together.length + log.single.length, 9, 'without a stop: all, 2 halves, 4 single runs, then the second round with 1 and 1');
});

// Sweep / edge
test('should put mutants of one line in different rounds when lines of two files have the same number', () => {
  const other = { id: 'o1', file: 'b.mjs', line: 1, newLine: 'o1' };
  assert.deepEqual(rounds([mutant(1), mutant(1, 'm1b'), other, mutant(2)]).map(r => r.map(m => m.id)), [['m1', 'o1', 'm2'], ['m1b']]);
});

// Sweep / fail
test('should refuse to plant when the file is a symlink', t => {
  const dir = realTemp(t), outside = join(realTemp(t), 'outside.mjs');
  writeFileSync(outside, 'x\n');
  symlinkSync(outside, join(dir, FILE));
  assert.throws(() => plant(dir, [mutant(1)]), /not a regular file: a\.mjs/);
  assert.equal(readFileSync(outside, 'utf8'), 'x\n');
});

// Sweep / edge
test('should start the slowest test first when the sweep has several', async t => {
  const sec = { A: 1, B: 9, C: 4 }, { log } = await run(t, all.slice(0, 1), ['A', 'B', 'C'], { fails: () => false, sec: name => sec[name] });
  assert.deepEqual(log.together.map(([name]) => name), ['B', 'C', 'A']);
});

// Sweep / edge
test('should run three survivors one by one and no halves when their test fails', async t => {
  const { log } = await run(t, all.slice(0, 3), ['T'], { fails: ids => ids.includes('m2') });
  assert.deepEqual([log.together.length, log.single.map(([, id]) => id)], [1, ['m1', 'm2', 'm3']]);
});
