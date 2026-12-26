// Tests of runMutation's worker loop (ADR 0011 Interface) with a fake in-process runner (the `inproc` option of proc.runIn): it runs nothing, answers each
// mutant run with the exit code the test picks, and records the tree (cwd) each run got. So the tests see when a tree is kept and when it is thrown away and
// extracted again, how the budget stops the loop, and what a reused verdict carries, in well under a second per run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { calcOpts, calcRepo } from './fixtures/repo.mjs';
import { runMutation } from './engine.mjs';
import { headRunDoc, runIdentity, writeHeadRun } from './proc.mjs';

const STAMP = /ZT-MUTANT (X-[0-9a-f]{8})/;
// decide(call, signal) -> { exit, stamp = true } for each mutant run; a run that is not a mutant (the baseline) passes. stamp: false leaves out the line the wrapped
// command prints after its restore, as when the command was cut short.
function fakeRunner(decide = () => ({ exit: 1 })) {
  const calls = [];
  const inproc = async ({ cwd, cmd, timeout, signal, onData }) => {
    const id = STAMP.exec(cmd[2])?.[1];
    if (!id) return { exit: 0 };
    const call = { id, cwd, timeout, n: calls.length, trees: readdirSync(dirname(cwd)).filter(n => n.startsWith('mut-')).length };
    calls.push(call);
    const { exit, stamp = true } = await decide(call, signal);
    onData(`ZT-RUN fake-${call.n} exit=${exit}\n`);
    if (stamp) onData(`ZT-MUTANT ${id} fake exit=${exit}\n`);
    return { exit };
  };
  return { inproc, calls };
}

// src/aaa.mjs and src/calc.mjs are imported by the test, src/bbb.mjs by nothing: its mutants sort between the other two and run against no test
const AAA = 'export const inc = n => n + 1;\n', BBB = 'export const dec = n => n - 1;\n';
const TEST_ABC = "import { inc } from '../src/aaa.mjs';\nimport { isBig } from '../src/calc.mjs';\n";
const abcRepo = t => calcRepo(t, { testText: TEST_ABC, extra: { 'src/aaa.mjs': AAA, 'src/bbb.mjs': BBB } });
const distinct = calls => new Set(calls.map(c => c.cwd)).size;

test('should keep a tree after a run that ended cleanly and extract a new one after a run that did not when one worker runs every mutant (Module happy)', async t => {
  const fx = abcRepo(t);
  const first = special => (call => (call.n === 0 ? special : { exit: 1 }));
  // [name, the first mutant run's answer, whether the tree is replaced after it]
  const cases = [
    ['a stamped pass', first({ exit: 0 }), false],
    ['a stamped fail', first({ exit: 1 }), false],
    ['a pass with no stamp', first({ exit: 0, stamp: false }), true],
    ['no sandbox (86)', first({ exit: 86 }), false],
    ['a patch that failed (125)', first({ exit: 125 }), true],
    ['a timeout (124)', first({ exit: 124 }), true],
  ];
  for (const [name, decide, replaced] of cases) {
    const { inproc, calls } = fakeRunner(decide);
    const r = await runMutation(calcOpts(fx, { inproc, jobs: 1 }));
    assert.ok(calls.length >= 4, `${name}: ${calls.length} runs`);
    assert.ok(r.mutants.some(m => m.file === 'src/bbb.mjs' && m.result === 'survived' && m.reason === 'no test file imports this file'), name);
    assert.ok(calls.findIndex(c => c.id.startsWith('X-') && r.mutants.find(m => m.id === c.id).file === 'src/calc.mjs') > 0, `${name}: calc runs after aaa and bbb`);
    if (replaced) {
      assert.notEqual(calls[1].cwd, calls[0].cwd, `${name}: a new tree after the first run`);
      assert.equal(distinct(calls.slice(1)), 1, `${name}: kept afterwards`);
    } else assert.equal(distinct(calls), 1, `${name}: one tree for every run, the bbb mutants that ran nothing included`);
  }

  // a run that throws (here: the limiter) is inconclusive and its tree is replaced; slot 1 is the baseline, slot 3 the second mutant
  const { inproc, calls } = fakeRunner();
  let slot = 0;
  const slots = fn => (++slot === 3 ? Promise.reject(new Error('slot broke')) : fn());
  const r = await runMutation(calcOpts(fx, { inproc, jobs: 1, slots }));
  assert.equal(r.mutants.filter(m => m.result === 'inconclusive' && m.reason === 'slot broke').length, 1);
  assert.notEqual(calls[1].cwd, calls[0].cwd, 'a new tree after the run that threw');
  assert.equal(distinct(calls.slice(1)), 1);
});

test('should give the runner a 120 second timeout and start one tree when timeout is not set and only one mutant runs (Module edge)', async t => {
  const fx = calcRepo(t);
  const { inproc, calls } = fakeRunner();
  const r = await runMutation(calcOpts(fx, { inproc, timeout: undefined, max: 1, jobs: 4 }));
  assert.equal(r.mutants.length, 1);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].timeout, 120);
  assert.equal(calls[0].trees, 1, 'one worker tree for one mutant, though jobs is 4');
  assert.match(basename(calls[0].cwd), /^mut-/);
});

test('should run mutants until the clock passes the budget and skip the rest when budgetStrict is false (FinalSpeed edge)', async t => {
  const fx = calcRepo(t);
  let clock = 0;
  t.mock.method(performance, 'now', () => clock);
  // budget 1 s: the deadline is 1000 ms on the fake clock. After run 1 the clock is exactly at it (not past: the next mutant runs), after run 2 just past it.
  const { inproc, calls } = fakeRunner(call => { clock = call.n === 0 ? 1000 : 1000.5; return { exit: 1 }; });
  const r = await runMutation(calcOpts(fx, { inproc, jobs: 1, budget: 1, budgetStrict: false }));
  assert.ok(r.mutants.length >= 4, String(r.mutants.length));
  assert.equal(calls.length, 2);
  assert.deepEqual(r.mutants.map(m => m.result), r.mutants.map((_, i) => (i < 2 ? 'killed' : 'skipped')));
});

test('should stop the running mutant at the deadline when budgetStrict is not set (FinalSpeed fail)', async t => {
  const fx = calcRepo(t);
  // a mutant run that hangs until it is stopped, at most 5 s
  const { inproc, calls } = fakeRunner((_, signal) => new Promise(done => {
    const late = setTimeout(() => done({ exit: 0 }), 5000);
    signal.addEventListener('abort', () => { clearTimeout(late); done({ exit: 0, stamp: false }); }, { once: true });
  }));
  const t0 = performance.now();
  const r = await runMutation(calcOpts(fx, { inproc, jobs: 1, budget: 0.2 }));
  assert.ok(performance.now() - t0 < 4000, 'stopped at the deadline, not after the 5 s the run would take');
  assert.equal(calls.length, 1);
  assert.ok(r.mutants.every(m => m.result === 'skipped'), JSON.stringify(r.mutants.map(m => m.result)));
});

test('should carry by, run and quote of the earlier verdict when a reused mutant is reported killed (FinalSpeed happy)', async t => {
  const fx = calcRepo(t);
  const first = await runMutation(calcOpts(fx, { inproc: fakeRunner().inproc }));
  assert.ok(first.mutants.every(m => m.result === 'killed' && m.by === 'test/calc.test.mjs' && m.run.startsWith('fake-') && m.quote));
  const saved = join(fx.dir, 'first.json');
  writeFileSync(saved, JSON.stringify(first));
  const { inproc, calls } = fakeRunner();
  const again = await runMutation(calcOpts(fx, { inproc, reuse: [saved] }));
  assert.equal(calls.length, 0, 'nothing runs again');
  assert.deepEqual(again.mutants, first.mutants.map(({ exit, ...m }) => ({ ...m, reused: true })), 'the exit code is not carried over');
});

test('should ignore an earlier Result whose mutants are not a list when reuse names it (FinalSpeed edge)', async t => {
  const fx = calcRepo(t);
  const odd = join(fx.dir, 'odd.json');
  writeFileSync(odd, JSON.stringify({ mutants: { 'X-00000000': { result: 'killed' } }, blobs: {} }));
  const { inproc, calls } = fakeRunner();
  const r = await runMutation(calcOpts(fx, { inproc, reuse: [odd] }));
  assert.ok(r.mutants.length > 0 && r.mutants.every(m => !m.reused));
  assert.equal(calls.length, r.mutants.length);
});

test('should report each mutant once with a count that ends at the total when onProgress is a function', async t => {
  const fx = abcRepo(t);
  const seen = [];
  const r = await runMutation(calcOpts(fx, { inproc: fakeRunner().inproc, jobs: 2, onProgress: p => seen.push(p) }));
  assert.equal(seen.length, r.mutants.length);
  assert.deepEqual(seen.map(p => p.done), seen.map((_, i) => i + 1), 'done counts up by one');
  assert.ok(seen.every(p => p.total === r.mutants.length));
  assert.deepEqual(seen.map(p => p.mutant.id).sort(), r.mutants.map(m => m.id).sort(), 'each mutant once');
  assert.ok(seen.every(p => r.mutants.find(m => m.id === p.mutant.id).result === p.mutant.result));
});

test('should report reused mutants too when reuse gives every verdict', async t => {
  const fx = calcRepo(t);
  const first = await runMutation(calcOpts(fx, { inproc: fakeRunner().inproc }));
  const saved = join(fx.dir, 'first.json');
  writeFileSync(saved, JSON.stringify(first));
  const seen = [];
  await runMutation(calcOpts(fx, { inproc: fakeRunner().inproc, reuse: [saved], onProgress: p => seen.push(p) }));
  assert.equal(seen.length, first.mutants.length);
  assert.ok(seen.every(p => p.mutant.reused === true));
});

test('should refuse onProgress when it is not a function', async t => {
  const fx = calcRepo(t);
  await assert.rejects(runMutation(calcOpts(fx, { inproc: fakeRunner().inproc, onProgress: 'yes' })), /onProgress must be a function/);
});

test('should say the test passes outside the sandbox and name the fix when no test passes on HEAD inside it', async t => {
  const fx = abcRepo(t);
  const inproc = async () => ({ exit: 1 }); // the sandbox fails every run, the baseline too
  const r = await runMutation(calcOpts(fx, { inproc, jobs: 1 }));
  assert.match(r.reason, /^unverifiable: no changed test file passes on HEAD inside the sandbox, but test\/\S+ passes outside it: /);
  assert.match(r.reason, /install bubblewrap/);
  assert.match(r.reason, /--ro <folder>/);
});

test('should keep the plain reason when the test fails outside the sandbox too', async t => {
  const fx = abcRepo(t);
  const inproc = async () => ({ exit: 1 });
  const r = await runMutation(calcOpts(fx, { inproc, jobs: 1, cmd: 'false {file}' }));
  assert.equal(r.reason, 'unverifiable: no changed test file passes on HEAD');
});

// Stopped / fail
test('should end at once and say interrupted when the signal comes while the first test runs outside the sandbox', { timeout: 60000 }, async t => {
  const fx = abcRepo(t), up = join(fx.dir, 'up'), stop = new AbortController();
  const run = runMutation(calcOpts(fx, { inproc: async () => ({ exit: 1 }), jobs: 1, signal: stop.signal, cmd: `sleep 300 > '${up}.out' & echo $! > '${up}.part'; mv '${up}.part' '${up}'; wait; : {file}` }));
  while (!existsSync(up)) await pause(20);
  const child = Number(readFileSync(up, 'utf8'));
  t.after(() => { try { process.kill(child, 'SIGKILL'); } catch { /* it is gone, as it must be */ } });
  stop.abort();
  const r = await run;
  assert.equal(r.interrupted, true);
  assert.equal(r.reason, undefined);
  assert.deepEqual([...new Set(r.mutants.map(m => m.result))], ['skipped']);
  // gone, or ended and not collected yet (Z): the whole process group was stopped
  const alive = () => { const s = spawnSync('ps', ['-o', 'stat=', '-p', String(child)], { encoding: 'utf8' }).stdout.trim(); return s !== '' && !s.startsWith('Z'); };
  while (alive()) await pause(20);
});

// Stopped / edge
test('should start no test outside the sandbox when the signal came before that and a saved head run gives the results', async t => {
  const fx = abcRepo(t), up = join(fx.dir, 'up'), baselineFrom = join(fx.dir, 'head-run.json'), cmd = `: > '${up}'; : {file}`;
  const opts = calcOpts(fx, { inproc: async () => ({ exit: 1 }), jobs: 1, baselineFrom, cmd });
  writeHeadRun(baselineFrom, headRunDoc(runIdentity({ ...opts, env: [], link: [], extraRo: [] }), [{ file: 'test/calc.test.mjs', exit: 1, sec: 1 }]));
  const free = await runMutation(opts);
  assert.deepEqual([free.baseline, existsSync(up)], [{ reused: true }, true], 'with no signal the test runs outside the sandbox');
  rmSync(up);
  const r = await runMutation({ ...opts, signal: AbortSignal.abort() });
  assert.deepEqual([r.interrupted, existsSync(up)], [true, false]);
});

// Stopped / edge
test('should still say interrupted when the test outside the sandbox is gone by the time it is killed', { timeout: 60000 }, async t => {
  const fx = abcRepo(t), up = join(fx.dir, 'up'), stop = new AbortController(), real = process.kill, killed = [];
  const run = runMutation(calcOpts(fx, { inproc: async () => ({ exit: 1 }), jobs: 1, signal: stop.signal, cmd: `: > '${up}'; exec sleep 300; : {file}` }));
  while (!existsSync(up)) await pause(20);
  t.mock.method(process, 'kill', (pid, sig) => { killed.push(sig); real.call(process, pid, sig); throw Object.assign(new Error('kill ESRCH'), { code: 'ESRCH' }); });
  stop.abort();
  assert.equal((await run).interrupted, true);
  assert.deepEqual(killed, ['SIGKILL']);
});

// Stopped / edge
test('should keep the plain reason when no shell can start outside the sandbox', async t => {
  const fx = abcRepo(t), path = process.env.PATH;
  t.after(() => { process.env.PATH = path; });
  const r = await runMutation(calcOpts(fx, { inproc: async () => { process.env.PATH = join(fx.dir, 'empty'); return { exit: 1 }; }, jobs: 1 }));
  assert.equal(r.reason, 'unverifiable: no changed test file passes on HEAD');
});

// Stopped / edge
test('should keep the plain reason when the test does not end outside the sandbox', async t => {
  for (const signal of [undefined, new AbortController().signal]) {
    const r = await runMutation(calcOpts(abcRepo(t), { inproc: async () => ({ exit: 1 }), jobs: 1, timeout: 1, signal, cmd: 'exec sleep 300; : {file}' }));
    assert.equal(r.reason, 'unverifiable: no changed test file passes on HEAD');
  }
});

test('should extract HEAD once per run and copy every other tree when a run starts a baseline tree, several workers and a replacement tree', async t => {
  const fx = abcRepo(t);
  const real = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim();
  const bin = join(fx.dir, 'bin'), log = join(fx.dir, 'archives.log');
  mkdirSync(bin);
  writeFileSync(join(bin, 'git'), `#!/bin/sh\nfor a in "$@"; do [ "$a" = archive ] && echo x >> '${log}'; done\nexec '${real}' "$@"\n`, { mode: 0o755 });
  const path = process.env.PATH;
  process.env.PATH = `${bin}:${path}`;
  t.after(() => { process.env.PATH = path; });
  const archives = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);
  for (const run of [1, 2]) {
    // the first mutant run of each worker ends without its stamp: that worker's tree is replaced
    const { inproc, calls } = fakeRunner(call => (call.n < 2 ? { exit: 0, stamp: false } : { exit: 1 }));
    const r = await runMutation(calcOpts(fx, { inproc, jobs: 2 }));
    assert.ok(r.mutants.length >= 4, String(r.mutants.length));
    assert.ok(distinct(calls) >= 3, `run ${run}: two worker trees and at least one replacement, got ${distinct(calls)}`);
    assert.equal(archives(), run, `run ${run}: one git archive per run, and the next run does not reuse this run's source`);
    assert.deepEqual(readdirSync(fx.scratch).filter(n => !n.startsWith('mut-')), [], 'the extracted source is removed after the run');
  }
});
