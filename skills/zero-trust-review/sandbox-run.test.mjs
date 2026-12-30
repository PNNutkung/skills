// Tests for sandbox-run.mjs. Everything that EXECUTES runs against the real backend on this host (skipped, with a reason, when --check says none);
// the plan, env and argument logic is tested as pure exported functions. There is no unsandboxed mode to test with: that is the point.
// Run: node --test sandbox-run.test.mjs. The docker test skips unless ZT_SANDBOX_IMAGE is set.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { HERE, RUN, run, mk, sh, lines, goneEverywhere, sleepToken, nodeRoot, probe, BACKEND, real, LT, mkRun, rows, yes, withMarker, mode, CLEAN_ENV } from './fixtures/sandbox-run.mjs';

test('--check prints the backend and exits 0, or "none" to stderr and exits 86', () => {
  if (BACKEND === 'none') return assert.match(probe.stderr, /^none$/m);
  assert.equal(probe.status, 0);
  assert.match(probe.stdout, /^(seatbelt|bwrap|docker)\n$/);
});

test('ZT_SANDBOX_MODE=none: exit 86, UNVERIFIABLE on stderr, command never runs', async () => {
  const d = mk(), marker = join(d, 'ran');
  const r = await run(['--cwd', d, '--rw', d, ...sh('echo x > "$0"', marker)], { ZT_SANDBOX_MODE: 'none' });
  assert.equal(r.code, 86);
  assert.match(r.stderr, /^UNVERIFIABLE: no sandbox backend/m);
  assert.equal(existsSync(marker), false);
  const c = await run(['--check'], { ZT_SANDBOX_MODE: 'none' });
  assert.equal(c.code, 86);
  assert.match(c.stderr, /^none$/m);
});

test('no env var turns confinement off or changes what runs: unknown modes and the old names stop the tool, the old test switches are ignored', async () => {
  const d = mk(), marker = join(d, 'ran'), cmd = ['--cwd', d, ...sh('echo x > "$0"', marker)]; // --cwd is readable, NOT writable: only a real sandbox stops this write
  for (const env of [{ ZT_SANDBOX_MODE: 'passthrough', ZT_TESTS_ONLY: '1' }, { ZT_TESTS_ONLY: '1' }, { ZT_TESTS_ONLY: '1', ZT_SANDBOX_PLAN: 'seatbelt' }, { ZT_SANDBOX_MODE: 'bogus' }, { ZT_SANDBOX_FORCE: 'docker' }]) {
    const r = await run(cmd, env);
    assert.equal(existsSync(marker), false, JSON.stringify(env));
    assert.doesNotMatch(r.stdout, /"argv"/, JSON.stringify(env));
    if (env.ZT_SANDBOX_MODE || env.ZT_SANDBOX_FORCE) {
      assert.equal(r.code, 64, JSON.stringify(env));
      assert.match(r.stderr, env.ZT_SANDBOX_FORCE ? /ZT_SANDBOX_FORCE was renamed: use ZT_SANDBOX_MODE=auto\|none\|seatbelt\|bwrap\|docker/ : /ZT_SANDBOX_MODE=\w+ is not valid: use one of auto, none, seatbelt, bwrap, docker/);
    }
    assert.notEqual((await run(['--check'], env)).stdout.trim(), 'passthrough', JSON.stringify(env));
  }
});

const listen = async () => {
  const srv = createServer(s => { srv.hits++; s.destroy(); });
  srv.hits = 0;
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  return srv;
};
const CONNECT_JS = "const s=require('net').connect(+process.argv[1],'127.0.0.1');s.on('connect',()=>{console.log('connected');process.exit(0)});s.on('error',e=>{console.log('blocked '+e.code);process.exit(3)})";
const connectCmd = port => [process.execPath, '-e', CONNECT_JS, String(port)];
const plain = (cmd, args) => new Promise(resolve => { // the same program with no sandbox around it, as a control
  const p = spawn(cmd, args, { env: CLEAN_ENV });
  let out = '';
  p.stdout.on('data', d => (out += d));
  p.on('close', () => resolve(out));
});

test('1. no network: TCP connect to a local listener fails inside, works unsandboxed', real, async () => {
  const srv = await listen(), d = mk();
  try {
    assert.equal((await plain(process.execPath, ['-e', CONNECT_JS, String(srv.address().port)])).trim(), 'connected', 'control: listener must be reachable unsandboxed');
    srv.hits = 0;
    const r = await run(['--cwd', d, '--ro', nodeRoot, '--', ...connectCmd(srv.address().port)]);
    assert.match(r.stdout, /^blocked/, r.stderr);
    assert.equal(srv.hits, 0);
  } finally { srv.close(); }
});

test('1b. --allow-port N opens 127.0.0.1:N only; other ports stay blocked; seatbelt only, others exit 86', real, async () => {
  const [a, b] = [await listen(), await listen()], d = mk();
  const [pa, pb] = [a.address().port, b.address().port], opts = ['--cwd', d, '--ro', nodeRoot];
  try {
    if (BACKEND !== 'seatbelt') {
      const r = await run([...opts, '--allow-port', String(pa), '--', ...connectCmd(pa)]);
      assert.equal(r.code, 86);
      assert.match(r.stderr, /^UNVERIFIABLE: --allow-port unsupported on this backend/m);
      return assert.equal(a.hits, 0);
    }
    const out = async (port, ...allow) => (await run([...opts, ...allow.flatMap(p => ['--allow-port', String(p)]), '--', ...connectCmd(port)])).stdout;
    assert.equal((await out(pa, pa)).trim(), 'connected');
    assert.match(await out(pb, pa), /^blocked/);
    assert.equal((await out(pb, pa, pb)).trim(), 'connected', 'repeatable');
    assert.match(await out(pa), /^blocked/, 'without the flag');
    assert.match(await out(pb), /^blocked/, 'without the flag');
    assert.equal(b.hits, 1);
  } finally { a.close(); b.close(); }
});

test('2. writes only under --rw and the runner temp dir (TMPDIR); --cwd is not writable', real, async () => {
  const cwd = mk(), rw = mk(), name = `.zt-sandbox-probe-${process.pid}`;
  const elsewhere = [HERE, homedir()];
  try {
    const r = await run(['--cwd', cwd, '--rw', rw, ...sh('for p in "$@" "$TMPDIR"; do (echo x > "$p/$0") 2>/dev/null && echo "w:$p" || echo "n:$p"; done', name, rw, cwd, ...elsewhere)]);
    const out = lines(r.stdout);
    assert.deepEqual(out.slice(0, 4), [`w:${rw}`, `n:${cwd}`, ...elsewhere.map(p => `n:${p}`)], r.stderr);
    assert.match(out[4], /^w:\//);
    assert.equal(out[4].slice(2).startsWith(realpathSync(tmpdir())), true);
    assert.equal(existsSync(out[4].slice(2)), false, 'runner temp dir removed after the run');
    assert.equal(existsSync(join(rw, name)), true);
    assert.equal(existsSync(join(cwd, name)), false);
  } finally { elsewhere.forEach(p => rmSync(join(p, name), { force: true })); }
});

test('3. reads are an allow-list: canary in $HOME and unlisted dirs are unreadable', real, async () => {
  const cwd = mk(), ro = mk(), rw = mk(), other = mk();
  const canary = join(homedir(), `.zt-sandbox-canary-${process.pid}`), secret = 'ZT-CANARY-CONTENT';
  const files = { cwd: join(cwd, 'f'), ro: join(ro, 'f'), rw: join(rw, 'f'), other: join(other, 'f') };
  Object.values(files).forEach(f => writeFileSync(f, secret));
  writeFileSync(canary, secret);
  try {
    const paths = [canary, files.other, files.cwd, files.ro, files.rw, '/etc/hosts'];
    const r = await run(['--cwd', cwd, '--ro', ro, '--rw', rw, ...sh('for p in "$@"; do cat "$p" >/dev/null 2>&1 && echo "r:$p" || echo "n:$p"; done', 'sh', ...paths)]);
    assert.deepEqual(lines(r.stdout), paths.map((p, i) => `${i < 2 ? 'n' : 'r'}:${p}`), r.stderr);
    const c = await run(['--cwd', cwd, '/bin/cat', canary]);
    assert.notEqual(c.code, 0);
    assert.equal((c.stdout + c.stderr).includes(secret), false);
  } finally { rmSync(canary, { force: true }); }
});

test('4. env is scrubbed to PATH LANG LC_ALL TERM TZ + --env; HOME is the runner temp dir', real, async () => {
  const d = mk();
  const r = await run(['--cwd', d, '--env', 'FOO=bar', '--env', 'EQ=a=b', '--', '/usr/bin/env'], { ZT_SECRET: '1', AWS_SECRET_ACCESS_KEY: 'x', LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8', TERM: 'xterm', TZ: 'UTC' });
  const env = Object.fromEntries(lines(r.stdout).map(l => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
  assert.equal(r.code, 0, r.stderr);
  // bwrap always sets PWD to its --chdir dir after clearing the env; it names the sandbox cwd and nothing else.
  const pwd = BACKEND === 'bwrap' ? ['PWD'] : [];
  assert.deepEqual(Object.keys(env).sort(), ['EQ', 'FOO', 'HOME', 'LANG', 'LC_ALL', 'PATH', ...pwd, 'TERM', 'TMPDIR', 'TZ']);
  if (pwd.length) assert.equal(env.PWD, d);
  assert.equal(env.FOO, 'bar');
  assert.equal(env.EQ, 'a=b');
  assert.equal(env.HOME, env.TMPDIR);
  assert.notEqual(env.HOME, homedir());
  assert.equal(env.PATH, process.env.PATH);
});

test('5. timeout: sleep 30 with --timeout 1 returns 124 fast and leaves nothing alive', real, async () => {
  const d = mk();
  const t = sleepToken();
  const r = await run(['--cwd', d, '--rw', d, '--timeout', '1', ...sh(`sleep ${t} & echo $! > "$0/kid"; echo $$ > "$0/sh"; wait`, d)]);
  assert.equal(r.code, 124, r.stderr);
  assert.ok(r.ms < 5000, `took ${r.ms} ms`);
  assert.equal(await goneEverywhere(t, ['kid', 'sh'].map(f => +readFileSync(join(d, f), 'utf8'))), true);
});

test('5b. timeout: SIGTERM-ignoring tree is SIGKILLed after 2 s', real, async () => {
  const d = mk();
  const t = sleepToken();
  const r = await run(['--cwd', d, '--rw', d, '--timeout', '1', ...sh(`trap "" TERM; sleep ${t} & echo $! > "$0/kid"; wait`, d)]);
  assert.equal(r.code, 124, r.stderr);
  assert.ok(r.ms < 5000, `took ${r.ms} ms`);
  assert.equal(await goneEverywhere(t, [+readFileSync(join(d, 'kid'), 'utf8')]), true);
});

test('6. child exit code and stdout/stderr pass through', real, async () => {
  const r = await run(['--cwd', mk(), ...sh('echo out; echo err >&2; exit 7')]);
  assert.equal(r.code, 7);
  assert.equal(r.stdout, 'out\n');
  assert.match(r.stderr, /^err$/m);
});

test('usage errors exit 64 and never run anything', async () => {
  assert.equal((await run(['--cwd', mk()])).code, 64);
  assert.equal((await run(['--rw', '/nonexistent-zt-dir', '--', '/usr/bin/true'])).code, 64);
});

test('programs run inside: sh, git, node, python3', real, async () => {
  const cwd = mk(), py = spawnSync('python3', ['-c', 'import sys;print(sys.executable)'], { encoding: 'utf8' }).stdout.trim();
  const cases = [[[], ['/bin/sh', '-c', 'echo ok'], 'ok'], [[], ['git', '--version'], /^git version/], [['--ro', nodeRoot], [process.execPath, '-e', 'console.log(1)'], '1']];
  if (py) cases.push([['--ro', dirname(dirname(realpathSync(py)))], [realpathSync(py), '-c', 'print(1)'], '1']);
  for (const [opts, cmd, want] of cases) {
    const r = await run(['--cwd', cwd, ...opts, '--', ...cmd]);
    assert.equal(r.code, 0, `${cmd[0]}: ${r.stderr}`);
    typeof want === 'string' ? assert.equal(r.stdout.trim(), want, cmd[0]) : assert.match(r.stdout, want, cmd[0]);
  }
});

const VENV = '/Users/ptanavongchi/work/superset-BIIDEV-1364/venv';
test('venv python runs when its dir and the resolved interpreter prefix are passed via --ro', real.skip || !existsSync(VENV) ? { skip: real.skip || 'venv not on this host' } : {}, async () => {
  const prefix = dirname(dirname(realpathSync(join(VENV, 'bin/python'))));
  const r = await run(['--cwd', mk(), '--ro', VENV, '--ro', prefix, '--', join(VENV, 'bin/python'), '-c', 'import sys;print(sys.prefix)']);
  assert.equal(r.stdout.trim(), VENV, r.stderr);
});

test('docker backend: no network, read-only root, exit code passes through', process.env.ZT_SANDBOX_IMAGE ? {} : { skip: 'ZT_SANDBOX_IMAGE not set' }, async () => {
  const r = await run(['--cwd', mk(), ...sh('touch /zt-probe 2>/dev/null && echo rw || echo ro; exit 7')], { ZT_SANDBOX_MODE: 'docker' });
  assert.equal(r.code, 7, r.stderr);
  assert.equal(r.stdout.trim(), 'ro');
});

// --- ledger: RUN/exec.jsonl, written by the runner after every command. Real backend only (the runner has no other mode). ---
test('ledger: one line per command, exact fields, ZT-RUN is the last stderr line, exit code and passthrough unchanged, file is 0600', real, async () => {
  const d = mk(), runDir = mkRun(), cmd = sh('echo out; echo err >&2; exit 7');
  const r = await run(['--cwd', d, '--run', runDir, ...cmd], LT);
  assert.equal(r.code, 7);
  assert.equal(r.stdout, 'out\n');
  assert.match(r.stderr, /^err$/m);
  const [row, ...more] = rows(join(runDir, 'exec.jsonl'));
  assert.equal(more.length, 0);
  assert.deepEqual(Object.keys(row), ['id', 'ts', 'cmd', 'cwd', 'exit', 'sec', 'out', 'backend']);
  assert.match(row.id, /^r[0-9a-z]+-[0-9a-z]{4}$/);
  assert.equal(new Date(row.ts).toISOString(), row.ts);
  assert.deepEqual(row.cmd, cmd.slice(1));
  assert.equal(row.cwd, realpathSync(d));
  assert.equal(row.exit, 7);
  assert.equal(row.sec, Math.round(row.sec * 10) / 10);
  assert.equal(row.backend, BACKEND, 'always the real backend name');
  assert.deepEqual(lines(row.out).sort(), ['err', 'out']);
  assert.equal(lines(r.stderr).at(-1), `ZT-RUN ${row.id} exit=${row.exit}`);
  assert.equal(mode(join(runDir, 'exec.jsonl')), 0o600);
});

test('ledger is append-only: each command adds a line with its own id', real, async () => {
  const d = mk(), runDir = mkRun();
  for (const c of ['true', 'false']) await run(['--cwd', d, '--run', runDir, ...sh(c)], LT);
  const got = rows(join(runDir, 'exec.jsonl'));
  assert.deepEqual(got.map(x => x.exit), [0, 1]);
  assert.notEqual(got[0].id, got[1].id);
});

test('ledger out: <= 8000 chars kept whole; longer = first 4000 + "\\n...\\n" + last 4000; stdout still passes through whole', real, async () => {
  const d = mk(), runDir = mkRun();
  for (const n of [8000, 8001, 300000]) {
    const r = await run(['--cwd', d, '--run', runDir, ...yes(n)], LT);
    assert.equal(r.stdout.length, n, `stdout passthrough ${n}`);
  }
  const [a, b, c] = rows(join(runDir, 'exec.jsonl')), want = s => `${s.slice(0, 4000)}\n...\n${s.slice(-4000)}`;
  const full = n => Array.from({ length: Math.ceil(n / 17) }, () => '0123456789abcdef\n').join('').slice(0, n);
  assert.equal(a.out, full(8000));
  assert.equal(b.out, want(full(8001)));
  assert.equal(c.out, want(full(300000)));
  assert.equal(c.out.length, 8005);
});

test('ledger tee is live: output reaches the caller before the command ends', real, async () => {
  const p = spawn(process.execPath, [RUN, '--cwd', mk(), '--run', mkRun(), ...sh('echo first; sleep 2; echo second')], { env: { ...CLEAN_ENV, ...LT } });
  const t0 = Date.now(), closed = new Promise(r => p.on('close', r));
  const firstAt = await Promise.race([new Promise(r => p.stdout.once('data', () => r(Date.now() - t0))), closed.then(() => Infinity)]);
  assert.ok(firstAt < 1500, `first chunk after ${firstAt} ms`);
  await closed;
});

test('ledger dir resolution: --run beats ZT_RUN_DIR beats the active marker (a marker target may live anywhere we own)', real, async () => {
  const [d, viaMarker, viaEnv, viaFlag] = [mk(), mk(), mkRun(), mkRun()], marker = withMarker(viaMarker);
  const go = (args, env) => run(['--cwd', d, ...args, ...sh('true')], { ...LT, ...marker, ...env });
  await go(['--run', viaFlag], { ZT_RUN_DIR: viaEnv });
  await go([], { ZT_RUN_DIR: viaEnv });
  await go([], {});
  await go(['--run', viaMarker], {}); // explicit, but it IS the marker's own target
  assert.deepEqual([viaFlag, viaEnv, viaMarker].map(x => rows(join(x, 'exec.jsonl')).length), [1, 1, 2]);
});

test('ledger: marker older than 12 h is inactive; a fresh one is not; no run dir = no ledger and no ZT-RUN line', real, async () => {
  const [d, stale, fresh] = [mk(), mk(), mk()];
  const s = await run(['--cwd', d, ...sh('echo hi')], { ...LT, ...withMarker(stale, 13) });
  assert.equal(s.code, 0);
  assert.equal(s.stdout, 'hi\n');
  assert.equal(existsSync(join(stale, 'exec.jsonl')), false);
  assert.doesNotMatch(s.stderr, /ZT-RUN/);
  await run(['--cwd', d, ...sh('true')], { ...LT, ...withMarker(fresh, 11.9) });
  assert.equal(rows(join(fresh, 'exec.jsonl')).length, 1);
});

test('--run or ZT_RUN_DIR naming any other dir we own (not under the per-user base, not the marker target) writes no ledger', real, async () => {
  const [d, other] = [mk(), mk()];
  for (const [args, env] of [[['--run', other], {}], [[], { ZT_RUN_DIR: other }], [['--run', other], { ZT_RUN_DIR: other }]]) {
    const r = await run(['--cwd', d, ...args, ...sh('echo hi')], { ...LT, ...env });
    assert.equal(r.code, 0);
    assert.equal(r.stdout, 'hi\n');
    assert.doesNotMatch(r.stderr, /ZT-RUN|ledger/);
  }
  assert.deepEqual(readdirSync(other), []);
});

test('a planted marker is ignored: world-writable marker file or dir, symlinked marker; the old shared <tmpdir>/zt-review/.active is not read at all', real, async () => {
  const d = mk(), target = mk(), legacyTmp = mk();
  const cases = [withMarker(target, 0, { fileMode: 0o666 }), withMarker(target, 0, { dirMode: 0o777 })];
  const link = withMarker(mk()), realFile = join(link.ZT_MARKER_DIR, '.real');
  writeFileSync(realFile, `${target}\n`, { mode: 0o600 });
  rmSync(join(link.ZT_MARKER_DIR, '.active'));
  symlinkSync(realFile, join(link.ZT_MARKER_DIR, '.active'));
  cases.push(link);
  mkdirSync(join(legacyTmp, 'zt-review'));
  writeFileSync(join(legacyTmp, 'zt-review', '.active'), `${target}\n`);
  cases.push({ TMPDIR: legacyTmp, ZT_MARKER_DIR: join(legacyTmp, 'absent') });
  for (const env of cases) {
    const r = await run(['--cwd', d, ...sh('echo hi')], { ...LT, ...env });
    assert.equal(r.code, 0);
    assert.equal(r.stdout, 'hi\n');
    assert.doesNotMatch(r.stderr, /ZT-RUN/);
  }
  assert.equal(existsSync(join(target, 'exec.jsonl')), false);
});

test('an unsafe run dir (world-writable) from --run, ZT_RUN_DIR or the marker is skipped, never used; the next candidate wins', real, async () => {
  const [d, open, ok] = [mk(), mkRun(), mkRun()];
  chmodSync(open, 0o777);
  const go = (args, env) => run(['--cwd', d, ...args, ...sh('true')], { ...LT, ...env });
  await go(['--run', open], {});
  await go(['--run', open], { ZT_RUN_DIR: open, ...withMarker(open) });
  assert.equal(existsSync(join(open, 'exec.jsonl')), false);
  await go(['--run', open], { ZT_RUN_DIR: ok });
  assert.equal(rows(join(ok, 'exec.jsonl')).length, 1);
});

test('--ledger is not an option: exit 64, the command never runs; a run creates nothing but exec.jsonl in the run dir', real, async () => {
  const [d, runDir] = [mk(), mkRun()], marker = join(d, 'ran');
  const r = await run(['--cwd', d, '--rw', d, '--run', runDir, '--ledger', join(runDir, 'obs.jsonl'), ...sh('echo x > "$0"', marker)], LT);
  assert.equal(r.code, 64);
  assert.match(r.stderr, /unknown argument --ledger/);
  assert.equal(existsSync(marker), false);
  assert.deepEqual(readdirSync(runDir), []);
  assert.equal((await run(['--cwd', d, '--run', runDir, ...sh('true')], LT)).code, 0);
  assert.deepEqual(readdirSync(runDir), ['exec.jsonl']);
});

test('unsafe or unwritable ledger: one stderr warning, the command still runs, exit code and output unchanged, no ZT-RUN line, nothing followed', real, async () => {
  const d = mk(), elsewhere = mk(), victim = join(elsewhere, 'victim');
  writeFileSync(victim, 'untouched\n');
  const [planted, asDir, readOnly] = [mkRun(), mkRun(), mkRun()];
  symlinkSync(victim, join(planted, 'exec.jsonl')); // planted leaf symlink: O_NOFOLLOW must refuse it
  mkdirSync(join(asDir, 'exec.jsonl'));
  chmodSync(readOnly, 0o500); // still "ours and closed", but nothing can be created in it
  try {
    for (const [name, runDir] of Object.entries({ 'symlinked leaf': planted, 'leaf is a directory': asDir, 'read-only run dir': readOnly })) {
      const r = await run(['--cwd', d, '--run', runDir, ...sh('echo ok; exit 5')], LT);
      assert.equal(r.code, 5, name);
      assert.equal(r.stdout, 'ok\n', name);
      assert.equal(r.stderr.match(/^WARNING: .*ledger/gm)?.length, 1, `${name}: ${r.stderr}`);
      assert.doesNotMatch(r.stderr, /ZT-RUN/, name);
    }
  } finally { chmodSync(readOnly, 0o700); }
  assert.equal(readFileSync(victim, 'utf8'), 'untouched\n');
  assert.deepEqual(readdirSync(readOnly), []);
});

test('ledger also records a timeout (124) and a command that fails to start', real, async () => {
  const [d, runDir] = [mk(), mkRun()];
  assert.equal((await run(['--cwd', d, '--run', runDir, '--timeout', '1', ...sh('sleep 30')], LT)).code, 124);
  const r = await run(['--cwd', d, '--run', runDir, '--', '/nonexistent-zt-cmd'], LT);
  assert.notEqual(r.code, 0);
  const got = rows(join(runDir, 'exec.jsonl'));
  assert.deepEqual(got.map(x => x.exit), [124, r.code]);
  assert.match(got[1].out, /nonexistent-zt-cmd/);
  assert.equal(lines(r.stderr).at(-1), `ZT-RUN ${got[1].id} exit=${r.code}`);
});

test('ledger: a daemonized grandchild that escaped the process group and holds the pipes cannot hang the runner', real, async () => {
  const [d, runDir] = [mk(), mkRun()];
  const js = "const c=require('child_process').spawn('/bin/sleep',['5'],{detached:true,stdio:'inherit'});c.unref();console.log(c.pid)";
  const r = await run(['--cwd', d, '--run', runDir, '--ro', nodeRoot, '--', process.execPath, '-e', js], LT);
  try {
    assert.equal(r.code, 0, r.stderr);
    assert.ok(r.ms < 4000, `took ${r.ms} ms`);
    assert.equal(rows(join(runDir, 'exec.jsonl')).length, 1);
  } finally { const pid = +r.stdout.trim(); if (pid > 1) try { process.kill(pid); } catch { /* already gone */ } } // pid 0 would signal our own group
});
