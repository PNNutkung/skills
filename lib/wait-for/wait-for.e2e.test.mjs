// End-to-end tests for lib/wait-for/wait-for.mjs (ADR 0030 E2e, WaitFor): the CLI runs as a process for --file, --pid, --cmd, --ci (a fake gh on
// PATH) and --timeout, and prints one JSON line with exit 0 (reached), 1 (timeout) or 2 (usage).
//   node --test lib/wait-for/wait-for.e2e.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'wait-for.mjs');
const run = (args, opts = {}) => {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', ...opts });
  const lines = r.stdout.trim().split('\n');
  return { status: r.status, lines, json: JSON.parse(lines.at(-1) || 'null'), stderr: r.stderr };
};
// the CLI as a child process: resolves with its exit code and JSON line when it ends
const start = (args, opts = {}) => {
  const p = spawn(process.execPath, [CLI, ...args], { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  let out = '';
  p.stdout.on('data', d => { out += d; });
  return new Promise(done => p.on('close', status => done({ status, json: JSON.parse(out.trim() || 'null') })));
};
const withTemp = fn => { const dir = mkdtempSync(join(tmpdir(), 'wait-for-e2e-')); try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); } };

// E2e / happy
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 0 with one JSON line when the file appears while the CLI waits', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'wait-for-e2e-'));
  try {
    const done = start(['--file', 'out.txt', '--cwd', dir, '--every', '0.05', '--timeout', '20']);
    writeFileSync(join(dir, 'out.txt'), 'x');
    const r = await done;
    assert.equal(r.status, 0);
    assert.deepEqual([r.json.ok, r.json.state], [true, 'file out.txt exists']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// E2e / happy
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 0 when the process with the pid has ended', async () => {
  const child = spawn(process.execPath, ['-e', 'process.stdin.resume(); process.stdin.on("end", () => process.exit(0))'], { stdio: ['pipe', 'ignore', 'ignore'] });
  const done = start(['--pid', String(child.pid), '--every', '0.05', '--timeout', '20']);
  child.stdin.end();
  const r = await done;
  assert.deepEqual([r.status, r.json.ok, r.json.state], [0, true, `pid ${child.pid} ended`]);
});

// E2e / happy
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 0 when the shell test exits 0', () => {
  withTemp(dir => {
    writeFileSync(join(dir, 'ready'), '');
    const r = run(['--cmd', 'test -f ready', '--cwd', dir, '--timeout', '20']);
    assert.deepEqual([r.status, r.lines.length, r.json.ok], [0, 1, true]);
  });
});

// E2e / happy
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 0 when gh says every check run of the commit is completed', () => {
  withTemp(dir => {
    writeFileSync(join(dir, 'gh'), `#!/bin/sh\necho "$@" > "${join(dir, 'args')}"\necho '{"check_runs":[{"name":"t","status":"completed"}]}'\n`);
    chmodSync(join(dir, 'gh'), 0o755);
    const r = run(['--ci', 'abc', '--timeout', '20'], { env: { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}` } });
    assert.deepEqual([r.status, r.json], [0, { ok: true, state: 'ci abc: 1 check runs completed', seconds: r.json.seconds }]);
    assert.equal(readFileSync(join(dir, 'args'), 'utf8'), 'api repos/{owner}/{repo}/commits/abc/check-runs?per_page=100\n');
  });
});

// E2e / fail
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 1 with a why when the state is not reached before --timeout', () => {
  const r = run(['--cmd', 'false', '--timeout', '1', '--every', '0.05']);
  assert.equal(r.status, 1);
  assert.deepEqual(r.json, { ok: false, why: 'timeout after 1 s: cmd false exits 0 was not reached: last exit 1' });
});

// E2e / edge
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should exit 2 with the usage when no state, two states or a bad option is given', () => {
  for (const args of [[], ['--file', 'a', '--pid', '1'], ['--pid', 'x'], ['--what']]) {
    const r = run(args);
    assert.equal(r.status, 2, args.join(' '));
    assert.equal(r.json.ok, false);
    assert.match(r.json.why, /usage: wait-for\.mjs/, args.join(' '));
  }
});

// E2e / edge
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should not run as the CLI when another module imports it', () => {
  const code = `import(${JSON.stringify(pathToFileURL(CLI).href)}).then(m => console.log(typeof m.waitFor))`;
  for (const extra of [[], [join(tmpdir(), 'wait-for-no-such-file.mjs')]]) {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code, ...extra], { encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout], [0, 'function\n'], extra.join());
  }
});

// E2e / edge
// the CLI runs as its own process and imports no repo module, so a stubbed import cannot change what it does
// allow: Blank E2e
test('should print the usage and exit 0 when asked for help', () => {
  const r = spawnSync(process.execPath, [CLI, '--help'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /--ci <sha>/);
});
