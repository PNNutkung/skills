// Unit tests for the run-tests.mjs --shard split (ADR 0017): parseShard, shardFiles and the CLI. Kept apart from run-tests.test.mjs because they need
// no git checkout, so the mutation gate can run them in a plain extract of the tree. Run: node --test rules/checks/run-tests.shard.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONCURRENCY_FLAG, orderFiles, parseArgs, parseShard, shardFiles } from './run-tests.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RUN = join(HERE, 'run-tests.mjs');
// a node --test started from inside a test sees NODE_TEST_CONTEXT (even empty) and runs no files of its own
const cleanEnv = (extra = {}) => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'NODE_TEST_CONTEXT' && k !== CONCURRENCY_FLAG)), ...extra });
const tmp = t => { const d = mkdtempSync(join(tmpdir(), 'rt-')); t.after(() => rmSync(d, { recursive: true, force: true })); return d; };

test('should give every file to exactly one shard, keep the slowest-first order inside each and balance the known times when it splits the files into shards', () => {
  const times = { 'a.test.mjs': 9000, 'b.test.mjs': 8000, 'c.test.mjs': 3000, 'd.test.mjs': 3000, 'e.test.mjs': 2000, 'f.test.mjs': 1000 };
  const ordered = orderFiles(['new.test.mjs', ...Object.keys(times)], times);
  const parts = [1, 2].map(i => shardFiles(ordered, times, { index: i, total: 2 }));
  assert.deepEqual([...parts[0], ...parts[1]].sort(), [...ordered].sort(), 'every file once');
  for (const p of parts) assert.deepEqual(p, ordered.filter(f => p.includes(f)), 'order kept');
  const sum = p => p.reduce((n, f) => n + (times[f] ?? 0), 0);
  assert.deepEqual(parts.map(sum).sort(), [13000, 13000]);
  assert.deepEqual(shardFiles(ordered, times, null), ordered, 'no shard: every file');
  assert.deepEqual(shardFiles([], times, { index: 2, total: 2 }), []);
  // ties: equal load goes to the shard with fewer files; a file with no time weighs 0, so it never breaks a tie against a 1 ms file
  assert.deepEqual(shardFiles(['x', 'y'], { x: 0, y: 0 }, { index: 2, total: 2 }), ['y']);
  assert.deepEqual(shardFiles(['k', 'u', 'v'], { k: 1 }, { index: 2, total: 2 }), ['u', 'v']);
  // a shard with no file yet starts at exactly 0: a load is the plain sum of its file times, even past 2^53 ms where adding 1 is lost to rounding
  const huge = { f0: 2, f1: 2, f2: 2 ** 53 + 2, f3: 2 ** 53, f4: 2 ** 53 };
  assert.deepEqual(shardFiles(Object.keys(huge), huge, { index: 1, total: 2 }), ['f0', 'f2']);
});

test('should cover every file exactly once over all shards when the files, their times and the shard count are random (fuzz)', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 200; round++) {
    const n = Math.floor(rnd() * 30), total = 1 + Math.floor(rnd() * 5), times = {};
    const files = Array.from({ length: n }, (_, i) => `f${i}.test.mjs`);
    for (const f of files) if (rnd() < 0.8) times[f] = Math.floor(rnd() * 20000);
    const ordered = orderFiles(files, times);
    const all = Array.from({ length: total }, (_, i) => shardFiles(ordered, times, { index: i + 1, total })).flat();
    assert.deepEqual(all.sort(), [...files].sort(), `round ${round}`);
  }
});

test('should read i/n with 1 <= i <= n and throw naming the fix when a --shard value is not valid', () => {
  assert.deepEqual(parseShard('1/2'), { index: 1, total: 2 });
  assert.deepEqual(parseShard(' 3/3 '), { index: 3, total: 3 });
  assert.deepEqual(parseShard('1/1'), { index: 1, total: 1 });
  assert.equal(parseArgs(['x.test.mjs']).shard, null, 'no --shard: whole suite');
  assert.equal(parseArgs(['x.test.mjs']).dryRun, false);
  for (const bad of ['', '0/2', '3/2', '1/0', 'a/b', '1', '1/2/3', '-1/2', '1.5/2']) assert.throws(() => parseShard(bad), /--shard .* is not valid: use i\/n with 1 <= i <= n/, bad);
  assert.deepEqual(parseArgs(['--shard', '2/2', 'x.test.mjs']).shard, '2/2');
  assert.deepEqual(parseArgs(['--shard=1/2']).shard, '1/2');
  assert.throws(() => parseArgs(['--shard']), /--shard needs i\/n/);
});

test('should run only its shard of the files, run nothing for an empty shard and exit 2 with the fix for a bad shard when it runs with --shard', t => {
  const d = tmp(t);
  for (const f of ['a', 'b', 'c']) writeFileSync(join(d, `${f}.test.mjs`), "import { test } from 'node:test'; test('t', () => {});\n");
  writeFileSync(join(d, 'times.json'), JSON.stringify({ 'a.test.mjs': 3000, 'b.test.mjs': 2000, 'c.test.mjs': 1000 }));
  const files = ['a.test.mjs', 'b.test.mjs', 'c.test.mjs'];
  const dry = s => JSON.parse(spawnSync(process.execPath, [RUN, '--dry-run', '--times', 'times.json', '--shard', s, ...files], { cwd: d, encoding: 'utf8', env: cleanEnv() }).stdout).args.filter(a => a.endsWith('.test.mjs'));
  assert.deepEqual([dry('1/2'), dry('2/2')], [['a.test.mjs'], ['b.test.mjs', 'c.test.mjs']]);
  // more shards than files: an empty shard must not start node --test with no file (it would find every test file by itself)
  const empty = spawnSync(process.execPath, [RUN, '--shard', '3/3', 'a.test.mjs', 'b.test.mjs'], { cwd: d, encoding: 'utf8', env: cleanEnv() });
  assert.equal(empty.status, 0, empty.stderr);
  assert.deepEqual(JSON.parse(empty.stdout), { ok: true, shard: '3/3', files: 0 });
  const bad = spawnSync(process.execPath, [RUN, '--shard', '3/2', ...files], { cwd: d, encoding: 'utf8', env: cleanEnv() });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /--shard 3\/2 is not valid/);
});
