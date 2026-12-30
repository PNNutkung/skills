// Integration (ADR 0052): ways to a pass without the proof, and what a stopped or odd server leaves behind. Each was found by the review of #192.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { goodPlan, goodTries, greet, job, makeRepo } from './fixtures/realrun.mjs';
import { runProfile } from './profile.mjs';
import { runCommand } from './runner.mjs';
import { runUsers, withService } from './users.mjs';

const VERIFY = fileURLToPath(new URL('./verify.mjs', import.meta.url));
const QUICK = { VERIFY_PROFILE_ENABLED: 'false', VERIFY_CASES_CHECK_ENABLED: 'false' };
const PROVEN = { VERIFY_CASES_CHECK_ENABLED: 'false', VERIFY_PERF_P_MAX: '0.45' };
const spin = ms => `const end = process.cpuUsage().user + ${ms} * 1000; // both sides take longer in the same proportion on a busy machine\nlet x = 0;\nwhile (process.cpuUsage().user < end) for (let i = 0; i < 1e6; i++) x += i % 7;\nconsole.log('rows: 100');\n`;
const FOREVER = 'exec tail -f /dev/null';
/** A killed process can stay in the list as a zombie (Z) until its new parent reads it. */
const alive = pid => /^[^Z\s]/.test(spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
/** Resolves when the file is there. */
async function fileMade(dir, name) {
  const w = watch(dir), file = join(dir, name);
  try { while (!existsSync(file) || !readFileSync(file, 'utf8').endsWith('\n')) await once(w, 'change'); } finally { w.close(); }
  return readFileSync(file, 'utf8').trim();
}

describe('a pass needs the proof', { concurrency: true }, () => {
  // Slower / fail
  test('should fail a slower item when its users all got their answer', async t => {
    const fx = makeRepo(t, { files: { 'work.mjs': spin(0) }, branch: { 'work.mjs': spin(1000) }, env: PROVEN });
    const r = await fx.verify(goodPlan([greet('AC1', { run: 'node work.mjs', expect: 'rows', alone: undefined, users: { levels: [1], check: 'true' } })]));
    assert.match(r.out.failed[0]?.why.join('; ') ?? fx.md(), /^slower: /);
    assert.match(fx.section('AC1'), /^result: fail$/m);
    assert.match(fx.section('AC1'), /^users: 1: .* errors 0$/m);
  });

  // Tests / fail
  test('should read the jobs of the new commit when the section holds a pass of an older one', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.verify(goodPlan());
    await fx.noneFound();
    assert.equal((await fx.close()).code, 0);
    fx.commit({ 'notes.txt': 'more\n' }, 'second');
    fx.gh.jobs = [job('node 24', 'failure')];
    await fx.open();
    fx.putPlan(goodPlan());
    const only = await fx.run('--only', 'AC1');
    assert.ok(only.out.open.some(o => /^Tests: the CI jobs are those of \w{7}, and the code is at \w{7}: verify\.mjs status reads them again$/.test(o)), JSON.stringify(only.out.open));
    const status = await fx.status();
    assert.ok(status.out.errors.includes('Tests: node 24: failure'), JSON.stringify(status.out.errors));
    assert.equal((await fx.close()).code, 1);
  });

  // Finds / fail
  test('should wait for a verdict again when only a line of the output that looks like a field changed', async t => {
    const fx = makeRepo(t, { env: QUICK }), plan = goodPlan();
    plan.tries[0].run = 'cat "$HOME/said"';
    writeFileSync(join(fx.base, 'said'), 'result: 42 rows saved\n');
    await fx.verify(plan);
    await fx.noneFound();
    writeFileSync(join(fx.base, 'said'), 'result: all rows lost\n');
    const r = await fx.run();
    assert.equal(r.code, 1);
    assert.match(fx.section('Try:T1'), /^result: waiting$/m);
  });

  // Tries / fail
  test('should stay open when the tries are taken out of the plan before they have a verdict', async t => {
    const fx = makeRepo(t, { env: QUICK });
    await fx.verify(goodPlan());
    fx.putPlan(goodPlan([greet()], { tries: [] }));
    const { errors } = (await fx.status()).out;
    assert.ok(errors.includes('T1: it has no verdict and is not in the plan: put it back in tries, or take its section out of the verify file'), JSON.stringify(errors));
    assert.ok(errors.some(e => e.startsWith('tries: 3 or more real runs outside the DoD are needed')));
    assert.equal((await fx.close()).code, 1);
  });

  // Tries / fail
  test('should refuse the plan when a try has a broken server or the id of an item, or bugs is no list', async t => {
    const fx = makeRepo(t, { items: ['T1'], env: QUICK });
    await fx.open();
    const tries = goodTries();
    tries[1].service = { run: 'node server.mjs' };
    const r = await fx.plan(goodPlan([greet('T1')], { tries, bugs: {} }));
    assert.deepEqual(r.out.errors, [
      'bugs must be a list: [{ id, where, tests }]', 'T1: a DoD item has this id too: give the try another number',
      'T2: service needs run (starts the server) and ready (exits 0 when it answers)',
    ]);
    assert.equal((await fx.plan(goodPlan([greet('T1')], { tries, bugs: [null] }))).out.errors[0], 'bugs must be a list: [{ id, where, tests }]');
  });

  // Place / fail
  test('should refuse users when the item runs on another machine', async t => {
    const fx = makeRepo(t, { booked: '[production] the real system', env: { VERIFY_CASES_CHECK_ENABLED: 'false' } });
    await fx.open();
    fx.answers('A1: yes\n');
    const r = await fx.plan(goodPlan([{ id: 'AC1', env: 'production', remote: true, approved: 'A1', run: 'tool', expect: 'hello world', users: { check: 'true' } }]));
    assert.deepEqual(r.out.errors, ['AC1: users need a local run: verify.mjs starts them itself, on this machine or a test system']);
  });

  // Measure / edge
  test('should judge each run with its own baseline when the number of an item has one', async t => {
    const fx = makeRepo(t, { files: { 'work.mjs': spin(0) }, env: { VERIFY_CASES_CHECK_ENABLED: 'false' } });
    const number = { from: '/rows: (\\d+)/', baseline: { run: 'echo "rows: 101"' }, dropMaxPercent: 5, why: 'one row may go' };
    const r = await fx.verify(goodPlan([greet('AC1', { run: 'node work.mjs', expect: 'rows', number, alone: undefined, users: { levels: [1, 2], check: 'true' } })]));
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
  });

  // Off / happy
  test('should profile a tagged test when only the real run flag is off', async t => {
    const file = "import { test } from 'node:test';\n// AC1 / happy\ntest('should pass when it runs', () => {});\n";
    const fx = makeRepo(t, { files: { 'a.test.mjs': file }, env: { VERIFY_CASES_CHECK_ENABLED: 'false', VERIFY_REAL_RUN_ENABLED: 'false' } });
    const r = await fx.verify({ items: [{ id: 'AC1', env: 'cloud', run: 'node --test a.test.mjs', alone: 'each person runs their own' }] });
    assert.deepEqual(r.out.passed, ['AC1'], JSON.stringify(r.out));
  });
});

describe('the server of an item', { concurrency: true }, () => {
  const opts = t => { const fx = makeRepo(t); return { fx, o: { cwd: fx.repo, env: fx.env, readySec: 10 } }; };

  // Service / fail
  test('should not use a server when it answers before its own server starts', async t => {
    const other = createServer().listen(0, '127.0.0.1'), { o } = opts(t);
    t.after(() => other.close());
    await once(other, 'listening');
    const ready = `bash -c 'exec 3<>/dev/tcp/127.0.0.1/${other.address().port}'`;
    await assert.rejects(withService({ run: 'exit 1', ready }, o, () => 'ran'), { message: `something answers before the service starts, so this run would test the wrong server: stop it, or use another port: ${ready}` });
  });

  // Service / fail
  test('should refuse the service when it ended but left something that answers', async t => {
    const { fx, o } = opts(t);
    const service = { run: 'touch "$HOME/up"', ready: 'test -e "$HOME/up"' };
    await assert.rejects(withService(service, o, () => 'ran'), /^Error: the service ended although it answers: it still runs, so stop it by hand, then start it in the foreground, so that verify can stop it: touch/);
    assert.ok(existsSync(join(fx.base, 'up')));
  });

  // Service / edge
  test('should refuse the service when it answers only after it ended', async t => {
    const { o } = opts(t);
    // the 1st check runs before the start, the 2nd one ends when the service is gone and says no, the 3rd one says yes
    const ready = 'cd "$HOME"; echo x >> asked; case $(($(wc -l < asked))) in 1) exit 1;; 2) until test -e pid; do :; done; while kill -0 "$(cat pid)" 2>/dev/null; do :; done; exit 1;; esac';
    await assert.rejects(withService({ run: 'cd "$HOME"; echo $$ > new; mv new pid', ready }, o, () => 'ran'), /^Error: the service ended although it answers/);
  });

  // Service / edge
  test('should start the service after a short check when ready is a command that waits for the server', async t => {
    const { o } = opts(t), started = Date.now();
    const ready = 'until test -e "$HOME/up"; do :; done';
    assert.equal(await withService({ run: `touch "$HOME/up"; ${FOREVER}`, ready }, o, () => 'ran'), 'ran');
    assert.ok(Date.now() - started < 15000, `${Date.now() - started} ms`);
  });

  // Service / happy
  test('should read the baseline of a number while the service runs when an item is profiled', async t => {
    const { fx, o } = opts(t), number = { from: '/count: (\\d+)/', baseline: { run: 'cat "$HOME/live"' }, riseMaxPercent: 10, why: 'one row more than before' };
    const service = { run: `echo "count: 100" > "$HOME/live"; trap 'rm "$HOME/live"; exit' TERM; ${FOREVER} & wait`, ready: 'test -s "$HOME/live"' };
    const e = { id: 'AC1', kind: 'run', run: 'echo "count: 101"', number, service }, deps = { repo: fx.repo, runDir: fx.base, env: o.env, timeoutSec: 20, runsMin: 3, pMax: 0.05 };
    assert.deepEqual((await runProfile(e, deps)).why, []);
    const bad = await runProfile({ ...e, number: { ...number, baseline: { run: 'echo "count: 50"' } } }, deps);
    assert.match(bad.why[0], /^the command fails when it runs again: number 101 is 102% above baseline 50 \(rise limit 10%\)/);
  });

  // Service / fail
  test('should fail the users and the profile with the reason when the service does not start', async t => {
    const { fx, o } = opts(t), e = { id: 'AC1', run: 'echo hi', expect: 'hi', service: { run: 'echo no port; exit 3', ready: 'false' }, users: { levels: [1], check: 'true' } };
    const users = await runUsers(e, { ...o, timeoutSec: 20 });
    assert.deepEqual([users.pass, users.why], [false, ['1 users: the service ended before it was ready: no port']]);
    const profile = await runProfile(e, { repo: fx.repo, runDir: fx.base, env: o.env, timeoutSec: 20, runsMin: 2, pMax: 0.5 });
    assert.equal(profile.pass, false);
    assert.match(profile.why[0], /^the command fails when it runs again: the service ended before it was ready: no port \(4 of 4 runs\)/);
  });

  // Measure / edge
  test('should measure the command alone and say why when the folder is no git repo', async t => {
    const { fx, o } = opts(t);
    const r = await runProfile({ id: 'AC1', run: 'echo hi', expect: 'hi' }, { repo: fx.base, runDir: fx.base, env: o.env, timeoutSec: 20, runsMin: 2, pMax: 0.5 });
    assert.equal(r.pass, true, JSON.stringify(r));
    assert.match(r.extra[1], /^before: none \(.+\)$/);
  });

  // Service / edge
  test('should give the error and name no process group when a command cannot start', async () => {
    const started = [], r = await runCommand('echo hi', { cwd: '/no/such/dir/verify', env: process.env, timeoutSec: 20, onStart: g => started.push(g) });
    assert.equal(r.code, null);
    assert.match(r.output, /ENOENT/);
    assert.deepEqual(started, []);
  });

  // Service / edge
  // allow: Blank Service
  test('should still end with the code of the signal when a group is gone already', () => {
    const code = `import { liveGroups, stopWithGroups } from ${JSON.stringify(new URL('./runner.mjs', import.meta.url).href)};\nstopWithGroups();\nliveGroups.add(2 ** 22 + 1);\nsetInterval(() => {}, 1000);\nprocess.kill(process.pid, 'SIGTERM');`;
    assert.equal(spawnSync(process.execPath, ['--input-type=module', '-e', code], { timeout: 20000 }).status, 128 + 15);
  });

  // Service / fail
  test('should end in time and say why when a service leaves its process group', async t => {
    const { fx, o } = opts(t);
    const away = `const c = require('child_process').spawn('tail', ['-f', '/dev/null'], { detached: true, stdio: 'inherit' }); require('fs').writeFileSync(process.env.HOME + '/away', c.pid + '\\n');`;
    writeFileSync(join(fx.base, 'away.cjs'), away);
    const service = { run: `node "$HOME/away.cjs"; ${FOREVER}`, ready: 'test -s "$HOME/away"' };
    t.after(() => { try { process.kill(Number(readFileSync(join(fx.base, 'away'), 'utf8')), 'SIGKILL'); } catch { /* it ended */ } });
    await assert.rejects(withService(service, o, () => 'ran'), /^Error: the service left a process that verify cannot stop: stop it by hand, then start it in the foreground/);
  });

  // Service / fail
  test('should show the first error when the work fails and the service leaves its group too', async t => {
    const { fx, o } = opts(t);
    writeFileSync(join(fx.base, 'away.cjs'), "const c = require('child_process').spawn('tail', ['-f', '/dev/null'], { detached: true, stdio: 'inherit' }); require('fs').writeFileSync(process.env.HOME + '/away', c.pid + '\\n');");
    t.after(() => { try { process.kill(Number(readFileSync(join(fx.base, 'away'), 'utf8')), 'SIGKILL'); } catch { /* it ended */ } });
    await assert.rejects(withService({ run: `node "$HOME/away.cjs"; ${FOREVER}`, ready: 'test -s "$HOME/away"' }, o, () => { throw new Error('the work broke'); }), { message: 'the work broke' });
  });

  // Service / edge
  test('should end the server and the command when verify itself is stopped', async t => {
    for (const [signal, code] of [['SIGTERM', 143], ['SIGINT', 130]]) {
      const fx = makeRepo(t, { env: QUICK });
      await fx.open();
      fx.putPlan(goodPlan([greet('AC1', { run: `echo $$ > "$HOME/command"; ${FOREVER}`, service: { run: `echo $$ > "$HOME/server"; ${FOREVER}`, ready: 'test -s "$HOME/server"' } })]));
      const made = fileMade(fx.base, 'command');
      const p = spawn(process.execPath, [VERIFY, 'run'], { cwd: fx.repo, env: fx.env, stdio: 'ignore' }), exit = once(p, 'exit');
      const pids = [await made, readFileSync(join(fx.base, 'server'), 'utf8')].map(Number);
      assert.deepEqual(pids.map(alive), [true, true]);
      p.kill(signal);
      assert.deepEqual(await exit, [code, null]);
      assert.deepEqual(pids.map(alive), [false, false]);
    }
  });
});
