// ADR 0046: runIn of proc.mjs: more writable folders for the runner (o.rw), and a runner that a signal ended is a stop, not a result. The runners here are sh
// scripts, and once the real direct-run.mjs, which ends by the signal that stopped its command.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { realTemp } from './fixtures/coverage.mjs';
import { DIRECT_RUNNER } from './fixtures/repo.mjs';
import { runIn } from './proc.mjs';

const WAIT_MS = 15_000;
/** a sh runner with `body`; O(more): the options of runIn that start it */
function shRunner(t, body) {
  const dir = realTemp(t, 'mutproc-'), runner = join(dir, 'runner');
  writeFileSync(runner, `#!/bin/sh\n${body}\n`);
  chmodSync(runner, 0o755);
  return { dir, O: (more = {}) => ({ runner, env: ['PYTHONPATH=/x'], ro: [], timeout: 60, ...more }) };
}
const printer = t => shRunner(t, 'printf "%s " "$@"');
const argvOf = r => r.tail.split(' ').filter(Boolean);

// ---------------------------------------------------------------- more writable folders
// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill BoxRecord
// BoxRecord / happy
test('should give each extra writable folder to the runner as its own --rw when rw is given', async t => {
  const { dir, O } = printer(t);
  const argv = argvOf(await runIn(O({ rw: ['/one', '/two'], tail: 2000 }), dir, 'true'));
  const flags = argv.slice(0, argv.indexOf('--'));
  assert.deepEqual(flags.flatMap((f, i) => (f === '--rw' ? [flags[i + 1]] : [])), [dir, '/one', '/two']);
});

// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill BoxRecord
// BoxRecord / edge
test('should give the runner only its tree as a writable folder when rw is not given or empty', async t => {
  const { dir, O } = printer(t), want = ['--cwd', dir, '--rw', dir, '--timeout', '60', '--env', 'PYTHONPATH=/x', '--', 'sh', '-c', 'true'];
  for (const more of [{}, { rw: [] }]) assert.deepEqual(argvOf(await runIn(O({ ...more, tail: 2000 }), dir, 'true')), want, JSON.stringify(more));
});

// ---------------------------------------------------------------- a runner that a signal ended
// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// Stopped / happy
test('should say aborted when a signal that asks to stop ends the runner', async t => {
  for (const sig of ['TERM', 'INT', 'HUP']) {
    const { dir, O } = shRunner(t, `kill -${sig} $$\nexit 7`);
    const r = await runIn(O(), dir, 'true');
    assert.equal(r.aborted, true, `${sig}: ${JSON.stringify(r)}`);
  }
});

// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// Stopped / edge
test('should call it a timeout and not a stop when SIGKILL ends the runner', async t => {
  const { dir, O } = shRunner(t, 'kill -KILL $$');
  const r = await runIn(O(), dir, 'true');
  assert.deepEqual([r.exit, r.aborted], [124, undefined]);
});

// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// Stopped / edge
test('should keep the exit code as a result when the command ended itself and the runner ends normally', async t => {
  const { dir, O } = shRunner(t, 'exit 143');
  const r = await runIn(O(), dir, 'true');
  assert.deepEqual([r.exit, r.aborted], [143, undefined]);
});

// Stopped / fail
test('should say aborted when the real direct runner gets a signal while its command runs', async t => {
  const dir = realTemp(t, 'mutproc-'), pid = join(dir, 'pid');
  const pending = runIn({ runner: DIRECT_RUNNER, env: [], ro: [], timeout: 60 }, dir, `echo $PPID > pid.part; mv pid.part pid; exec sleep 50`);
  const until = Date.now() + WAIT_MS;
  while (!existsSync(pid) && Date.now() < until) await delay(20);
  process.kill(Number(readFileSync(pid, 'utf8')), 'SIGTERM'); // $PPID of the command: the runner
  const r = await pending;
  assert.equal(r.aborted, true, JSON.stringify(r));
});
