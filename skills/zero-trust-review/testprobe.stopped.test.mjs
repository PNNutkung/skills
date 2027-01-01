// ADR 0046: a test run that a signal stopped is not a result of testprobe.mjs: the verdict is `stopped`, no head run is written and the exit code is not 0. The
// command writes the pid of its runner, so the test can stop exactly one run. sandbox-run.mjs and direct-run.mjs are real here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { DIRECT_RUNNER, commit, envWith, git, realTemp, waitFor } from './fixtures/select.mjs';
import { createRunDir } from './runctx.mjs';

const PROBE = join(import.meta.dirname, 'testprobe.mjs'), SANDBOX = join(import.meta.dirname, 'sandbox-run.mjs');
const REFUSED = /^(LD_|DYLD_|NODE_OPTIONS$|NODE_PATH$|NODE_EXTRA_CA_CERTS$|BASH_ENV$|ENV$|PERL5OPT$|RUBYOPT$|PYTHONSTARTUP$|PYTHONHOME$)/;
const env = Object.fromEntries(Object.entries(envWith({ ZT_MARKER_DIR: join(import.meta.dirname, 'no-such-marker') })).filter(([k]) => !REFUSED.test(k)));
const skip = spawnSync(process.execPath, [SANDBOX, '--check'], { env }).status !== 0 && 'no sandbox on this host';
const T = 'tests/check.sh', OK = 'tests/ok.sh', PASSES = 'grep -q new src/value.txt\n';
const STOPS = ['SIGTERM', 'SIGINT', 'SIGHUP'];

/** base: value.txt says old; head: it says new. `check` is the test file T, OK exercises the change */
function repo(t, check) {
  const dir = realTemp(t, 'probestop-'), at = join(dir, 'repo');
  mkdirSync(at);
  git(at, 'init', '-q');
  const base = commit(at, { 'src/value.txt': 'old\n' }), head = commit(at, { 'src/value.txt': 'new\n', [T]: check, [OK]: PASSES });
  return { dir, repo: at, base, head, pid: join(dir, 'pid'), headOut: join(dir, 'head.json') };
}
/** starts a program and collects what it prints; ended: Promise<{ code, signal, stdout, stderr }> */
function started(t, file, args, more = {}) {
  const p = spawn(process.execPath, [file, ...args], { env, stdio: ['ignore', 'pipe', 'pipe'], ...more });
  t.after(() => p.kill('SIGKILL'));
  let stdout = '', stderr = '';
  p.stdout.setEncoding('utf8').on('data', d => { stdout += d; });
  p.stderr.setEncoding('utf8').on('data', d => { stderr += d; });
  return { p, ended: new Promise(done => p.on('close', (code, signal) => done({ code, signal, stdout, stderr }))) };
}
// only the sandbox refuses NODE_OPTIONS and the like: with the direct runner the tool gets the whole environment
const open = envWith({ ZT_MARKER_DIR: env.ZT_MARKER_DIR });
const probe = (t, fx, { runner = ['--runner', DIRECT_RUNNER], flake = 0, tests = [T, OK] } = {}) => started(t, PROBE, ['--repo', fx.repo, '--base', fx.base, '--head', fx.head,
  '--scratch', join(fx.dir, 'scratch'), '--cmd', 'sh {file}', '--tests', tests.join(','), '--flake', String(flake), '--head-out', fx.headOut, '--env', `PID=${fx.pid}`, ...runner], { env: runner[1] === DIRECT_RUNNER ? open : env });
const pidOf = fx => waitFor(() => existsSync(fx.pid) && Number(readFileSync(fx.pid, 'utf8')), 'the run to stop');
// sh code of a test file: writes the pid of the runner and hangs. The runner starts `sh -c <command>`, so it is the parent of the leader of this process group,
// or of this shell when sh -c gave its place to it: the leader's parent is right in both cases.
const HANG = 'lead=$(ps -o pgid= -p $$ | tr -d " ")\nps -o ppid= -p "$lead" | tr -d " " > "$PID.part"; mv "$PID.part" "$PID"\nexec sleep 50\n';
const NOT_AGAIN = 'if (set -C; true > "$PID.first") 2>/dev/null; then exit 0; fi\n';
const checkStopped = (fx, end) => {
  assert.notEqual(end.code, 0, end.stdout);
  const out = JSON.parse(end.stdout), verdicts = Object.fromEntries(out.tests.map(x => [x.file, x.verdict]));
  assert.equal(out.stopped, true);
  assert.equal(verdicts[T], 'stopped');
  assert.equal(existsSync(fx.headOut), false, 'nothing is saved for the next tool');
  return { out, verdicts };
};

// ---------------------------------------------------------------- testprobe.mjs
// Stopped / happy
test('should say stopped and save no head run when a signal ends the runner of a test that is fine', async t => {
  const fx = repo(t, `if grep -q new src/value.txt; then\n${HANG}fi\nexit 1\n`), run = probe(t, fx);
  process.kill(await pidOf(fx), 'SIGTERM');
  const end = await run.ended, { out, verdicts } = checkStopped(fx, end);
  assert.equal(end.code, 1);
  assert.equal(verdicts[OK], 'exercises-change', 'the other test file keeps its verdict');
  assert.match(out.summary, /1 stopped/);
});

// Stopped / fail
test('should not say exercises-change when a signal ends the run on the old code', async t => {
  const fx = repo(t, `if grep -q old src/value.txt; then\n${HANG}fi\n`), run = probe(t, fx, { tests: [T] });
  process.kill(await pidOf(fx), 'SIGTERM');
  checkStopped(fx, await run.ended);
});

// Stopped / edge
test('should say stopped when a signal ends one of the repeated runs', async t => {
  const fx = repo(t, `grep -q new src/value.txt || exit 1\n${NOT_AGAIN}${HANG}`), run = probe(t, fx, { tests: [T], flake: 1 });
  process.kill(await pidOf(fx), 'SIGHUP');
  checkStopped(fx, await run.ended);
});

// Stopped / edge
test('should call it a failed test and save the head run when the test program ends itself by a signal', async t => {
  const fx = repo(t, 'kill -TERM $$\nsleep 50\n'), end = await probe(t, fx).ended, out = JSON.parse(end.stdout);
  assert.deepEqual([end.code, out.stopped, out.tests[0].verdict], [0, undefined, 'fails-on-head']);
  assert.equal(existsSync(fx.headOut), true);
});

// Stopped / edge
for (const own of [[], ['--runner-inprocess']]) test(`should say stopped and save no head run when the tool itself gets the signal${own.length ? ' and the runner is in its process' : ''}`, async t => {
  const fx = repo(t, `if grep -q new src/value.txt; then\n${HANG}fi\nexit 1\n`), run = probe(t, fx, { runner: ['--runner', DIRECT_RUNNER, ...own] });
  await pidOf(fx);
  run.p.kill('SIGTERM');
  checkStopped(fx, await run.ended);
});

// the sandbox refuses NODE_OPTIONS, so the blank run cannot stub the tool
// allow: Skip A8
// allow: Blank Stopped
// Stopped / happy
test('should say stopped when a signal ends the sandbox of a test', { skip }, async t => {
  const fx = repo(t, 'if grep -q new src/value.txt; then echo up > src/up; exec sleep 50; fi\nexit 1\n'), runner = join(fx.dir, 'box');
  // the real sandbox runner, with its folder and then its pid written down for the run of T on the new code: the test reads the folder as soon as the pid is there
  writeFileSync(runner, `#!/bin/sh\nif [ "$1" = --cwd ] && grep -q new "$2/src/value.txt"; then echo "$2" > '${fx.pid}.tree'; echo $$ > '${fx.pid}'; fi\nexec '${process.execPath}' '${SANDBOX}' "$@"\n`);
  chmodSync(runner, 0o755);
  const run = probe(t, fx, { runner: ['--runner', runner], tests: [T] });
  const pid = await pidOf(fx), tree = readFileSync(`${fx.pid}.tree`, 'utf8').trim();
  await waitFor(() => existsSync(join(tree, 'src/up')), 'the test in the sandbox');
  process.kill(pid, 'SIGTERM');
  checkStopped(fx, await run.ended);
});

// ---------------------------------------------------------------- sandbox-run.mjs
// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// allow: Skip A8
// Stopped / happy
test('should stop the command, write the ledger line and end by the same signal when the sandbox runner gets one', { skip }, async t => {
  const run = createRunDir(`stopped-${randomUUID()}`);
  t.after(() => rmSync(run, { recursive: true, force: true }));
  await Promise.all(STOPS.map(async sig => {
    const dir = realTemp(t, 'boxstop-');
    const { p, ended } = started(t, SANDBOX, ['--run', run, '--cwd', dir, '--rw', dir, '--', 'sh', '-c', 'echo up > up; exec sleep 50']);
    await waitFor(() => existsSync(join(dir, 'up')), 'the command in the sandbox');
    p.kill(sig);
    const end = await ended, id = /^ZT-RUN (\S+) exit=\d+$/m.exec(end.stderr)?.[1];
    assert.deepEqual([end.signal, end.code], [sig, null]);
    assert.ok(id, `${sig}: no ledger line in ${end.stderr}`);
    const entry = readFileSync(join(run, 'exec.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).find(e => e.id === id);
    assert.notEqual(entry.exit, 0, sig);
  }));
});

// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// allow: Skip A8
// allow: Blank Stopped
// Stopped / edge
test('should stop the command and write the ledger line when the signal comes while the command starts', { skip }, async t => {
  const run = createRunDir(`early-${randomUUID()}`), dir = realTemp(t, 'boxstop-'), early = join(dir, 'early.mjs');
  t.after(() => rmSync(run, { recursive: true, force: true }));
  // the runner gets the signal at the moment its spawn returns
  writeFileSync(early, `import cp from 'node:child_process';
import { syncBuiltinESMExports as sync } from 'node:module';
const real = cp.spawn;
cp.spawn = (...a) => { const p = real(...a); process.kill(process.pid, 'SIGHUP'); return p; };
sync();
`);
  const end = await started(t, '--import', [early, SANDBOX, '--run', run, '--cwd', dir, '--rw', dir, '--', 'sh', '-c', 'exec sleep 50']).ended;
  assert.deepEqual([end.signal, end.code], ['SIGHUP', null]);
  assert.match(end.stderr, /^ZT-RUN \S+ exit=[1-9]\d*$/m);
});

// no mutant changes what this checks (#138); it fails when that code is broken by hand
// allow: Kill Stopped
// allow: Skip A8
// allow: Blank Stopped
// Stopped / edge
test('should end with the exit code and not by a signal when only the command in the sandbox was ended by one', { skip }, async t => {
  const dir = realTemp(t, 'boxstop-');
  const end = await started(t, SANDBOX, ['--cwd', dir, '--rw', dir, '--', 'sh', '-c', 'kill -TERM $$; sleep 50']).ended;
  assert.equal(end.signal, null);
  assert.ok(end.code > 0, String(end.code));
});
