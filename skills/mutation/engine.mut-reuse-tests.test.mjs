// Review fix (ADR 0011): a reused kill holds only while the mutated file AND the test that killed it have the same bytes (Result.testBlobs).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { KILLED_LINE, calcOpts, calcRepo, commit, git } from './fixtures/repo.mjs';
import { runMutation } from './engine.mjs';

const T = 'test/calc.test.mjs';
const WEAK = TEST => TEST.replace('isBig(10), true', 'isBig(50), true').replace('isBig(9), false', 'isBig(1), false');
const saved = (fx, name, r) => { const f = join(fx.dir, name); writeFileSync(f, JSON.stringify(r)); return f; };
// The earlier run on the strong test, made once for the file (each test made the same run on its own): a Result holds blobs and mutant ids, no paths,
// so it reads the same against each test's own copy of the repo.
let first;
const cleanups = [];
before(async () => { first = await runMutation(calcOpts(calcRepo({ after: f => cleanups.push(f) }))); });
after(() => { for (const f of cleanups) f(); });
const strongRepo = async t => ({ fx: calcRepo(t), first });

test('should record the blob of every test file the run used when a Result is made', async t => {
  const { fx, first } = await strongRepo(t);
  assert.deepEqual(first.testBlobs, { [T]: git(fx.repo, 'rev-parse', `${fx.head}:${T}`) });
});

test('should not reuse a kill and give the results of a fresh run when the killing test was weakened since the earlier Result', async t => {
  const { fx, first } = await strongRepo(t);
  const weak = WEAK((await import('./fixtures/repo.mjs')).TEST_CALC);
  assert.notEqual(weak, (await import('./fixtures/repo.mjs')).TEST_CALC);
  const head2 = commit(fx.repo, { [T]: weak }, 'weaken');
  const second = await runMutation(calcOpts(fx, { head: head2, reuse: [saved(fx, 'first.json', first)] }));
  const line = second.mutants.filter(m => m.line === KILLED_LINE);
  assert.ok(line.length >= 2);
  assert.ok(line.every(m => !m.reused), JSON.stringify(line));
  const fresh = await runMutation(calcOpts(fx, { head: head2 }));
  assert.deepEqual(second.mutants.map(m => [m.id, m.result]), fresh.mutants.map(m => [m.id, m.result]));
  // the weak test no longer pins the boundary: the two boundary mutants of the killed line now survive
  assert.ok(line.filter(m => m.result === 'survived').length >= 2, JSON.stringify(line.map(m => m.result)));
});

test('should still reuse the kills when the earlier Result names the same bytes of the mutated file and of the killing test', async t => {
  const { fx, first } = await strongRepo(t);
  const second = await runMutation(calcOpts(fx, { reuse: [saved(fx, 'first.json', first)] }));
  const killed = second.mutants.filter(m => m.line === KILLED_LINE);
  assert.ok(killed.length >= 2 && killed.every(m => m.result === 'killed' && m.reused === true), JSON.stringify(killed));
  assert.deepEqual(second.testBlobs, first.testBlobs);
  assert.ok(first.testBlobs && Object.keys(first.testBlobs).length === 1, 'the earlier Result has testBlobs');
});

test('should reuse nothing when the earlier Result has no testBlobs', async t => {
  const { fx, first } = await strongRepo(t);
  const { testBlobs, ...old } = first;
  assert.ok(testBlobs, 'a Result carries testBlobs');
  const second = await runMutation(calcOpts(fx, { reuse: [saved(fx, 'old.json', old)] }));
  assert.ok(second.mutants.every(m => !m.reused), JSON.stringify(second.mutants.filter(m => m.reused)));
  assert.deepEqual(second.mutants.map(m => m.result), first.mutants.map(m => m.result));
});

test('should not reuse a kill when its killing test is not among the tests of this run', async t => {
  const { fx, first } = await strongRepo(t);
  const moved = { ...first, mutants: first.mutants.map(m => (m.result === 'killed' ? { ...m, by: 'test/gone.test.mjs' } : m)) };
  const second = await runMutation(calcOpts(fx, { reuse: [saved(fx, 'moved.json', moved)] }));
  assert.ok(second.mutants.every(m => !m.reused), JSON.stringify(second.mutants.filter(m => m.reused)));
  assert.deepEqual(second.mutants.map(m => m.result), first.mutants.map(m => m.result));
});

test('should skip an earlier Result whose mutants is not a list and run every mutant when blobs and testBlobs are there', async t => {
  const { fx, first } = await strongRepo(t);
  const second = await runMutation(calcOpts(fx, { reuse: [saved(fx, 'bad.json', { ...first, mutants: null })] }));
  assert.ok(second.mutants.every(m => !m.reused));
  assert.deepEqual(second.mutants.map(m => m.result), first.mutants.map(m => m.result));
});
