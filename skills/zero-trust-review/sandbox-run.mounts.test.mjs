// Tests for sandbox-run.mjs, second half: --env, the launchers and which mounts are refused. The first half is sandbox-run.test.mjs; two files, so each stays under
// the 30 s cap of CI. Run: node --test sandbox-run.mounts.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { dirname, join } from 'node:path';
import { LAUNCHERS, LAUNCHER_PATH, buildEnv, buildPlan, checkMounts, dockerEnv, findGit, launcherBin, parseArgs, trustedBinary, validate, writableRoots } from './sandbox-run.mjs';
import { HERE, RUN, ISO, run, made, mk, sh, lines, nodeRoot, BACKEND, real, LT, mkRun, rows, withMarker, CLEAN_ENV } from './sandbox-run-fixture.mjs';

// --- --env: the caller's variables reach only the program inside the sandbox, never the launcher (sandbox-exec / bwrap / docker CLI), which runs unconfined ---
const usageOf = fn => { try { fn(); } catch (e) { return e.message; } return null; };
const DIR = mk();

test('--env names that load code outside the confinement are refused (usage error, exit 64), the command never runs', async () => {
  const marker = join(DIR, 'ran');
  const refused = ['LD_PRELOAD', 'LD_LIBRARY_PATH', 'DYLD_INSERT_LIBRARIES', 'DYLD_LIBRARY_PATH', 'NODE_OPTIONS', 'NODE_PATH', 'PERL5OPT', 'PERLLIB', 'RUBYOPT', 'RUBYLIB',
    'BASH_ENV', 'ENV', 'GCONV_PATH', 'IFS', 'PYTHONSTARTUP', 'PYTHONHOME', 'JAVA_TOOL_OPTIONS', '_JAVA_OPTIONS'];
  for (const name of refused) {
    const msg = usageOf(() => validate(parseArgs(['--cwd', DIR, '--env', 'FOO=ok', '--env', `${name}=/tmp/evil`, '--', '/bin/true'])));
    assert.match(msg ?? '', new RegExp(`--env ${name} is refused`), name);
    const r = await run(['--cwd', DIR, '--rw', DIR, '--env', `${name}=/tmp/evil`, ...sh('echo x > "$0"', marker)]);
    assert.equal(r.code, 64, name);
    assert.equal(existsSync(marker), false, name);
  }
  for (const ok of ['PYTHONPATH', 'LDX', 'ENVIRON', 'NODE_ENV', 'FOO']) {
    assert.equal(validate(parseArgs(['--cwd', DIR, '--env', `${ok}=1`, '--', '/bin/true'])).userEnv[ok], '1', ok);
  }
});

test('--ledger and unknown flags are usage errors in parseArgs', () => {
  assert.match(usageOf(() => parseArgs(['--ledger', 'x', '--', '/bin/true'])), /unknown argument --ledger/);
  assert.match(usageOf(() => parseArgs(['--bogus', '--', '/bin/true'])), /unknown argument --bogus/);
  assert.match(usageOf(() => parseArgs(['--env'])), /needs a value/);
  assert.match(usageOf(() => validate(parseArgs(['--cwd', DIR]))), /no command/);
});

const HOST = { PATH: '/host/evil:/usr/bin', LANG: 'C', FOO: 'from-host', LD_PRELOAD: '/evil.so', DYLD_INSERT_LIBRARIES: '/evil.dylib', NODE_OPTIONS: '--require /evil', SECRET: 's', DOCKER_HOST: 'unix:///d.sock', HOME: '/h' };
const BIN = { 'sandbox-exec': '/usr/bin/sandbox-exec', env: '/usr/bin/env', bwrap: '/usr/bin/bwrap', docker: '/usr/local/bin/docker' };
const ctx = (userEnv, bin = BIN) => {
  const tmp = '/zt-fake-base/tmp';
  return { cwd: '/w', rw: ['/w/out'], ro: ['/opt/x'], ports: [], cmd: ['/bin/echo', 'hi'], base: '/zt-fake-base', tmp, userEnv, image: 'img', hostEnv: HOST, bin, ...buildEnv(userEnv, tmp, HOST) };
};
const USER = { FOO: 'bar', EQ: 'a=b', PYTHONPATH: '/x', HOME: '/user-home' };

test('buildEnv: the launcher env has a FIXED PATH plus the allow-list and HOME/TMPDIR; the host PATH and user vars (even a user PATH or HOME) exist only for the inner program', () => {
  const { launcherEnv, env } = buildEnv(USER, '/t', HOST);
  assert.equal(LAUNCHER_PATH, '/usr/bin:/bin');
  assert.deepEqual(launcherEnv, { PATH: LAUNCHER_PATH, LANG: 'C', HOME: '/t', TMPDIR: '/t' });
  assert.deepEqual(env, { PATH: '/host/evil:/usr/bin', LANG: 'C', HOME: '/user-home', TMPDIR: '/t', FOO: 'bar', EQ: 'a=b', PYTHONPATH: '/x' });
  assert.deepEqual(buildEnv({}, '/t', {}).launcherEnv, { PATH: LAUNCHER_PATH, HOME: '/t', TMPDIR: '/t' });
  assert.equal(buildEnv({ PATH: '/mine' }, '/t', HOST).env.PATH, '/mine');
  assert.equal(buildEnv({ PATH: '/mine' }, '/t', HOST).launcherEnv.PATH, LAUNCHER_PATH);
});

test('dockerEnv: fixed PATH plus the host DOCKER_* vars, nothing else', () => {
  assert.deepEqual(dockerEnv({ ...HOST, DOCKER_CONFIG: '/c', DOCKER_CONTEXT: 'x', DOCKERISH: 'no', docker_host: 'no' }), { PATH: LAUNCHER_PATH, DOCKER_HOST: 'unix:///d.sock', DOCKER_CONFIG: '/c', DOCKER_CONTEXT: 'x' });
  assert.deepEqual(dockerEnv({}), { PATH: LAUNCHER_PATH });
});

test('buildPlan seatbelt: sandbox-exec and env are the resolved absolute paths and get only the fixed env; the program inside is env -i with the full env as K=V, then the command; nothing is written by planning', () => {
  const c = ctx(USER, { ...BIN, 'sandbox-exec': '/abs/sbx', env: '/abs/env' }), p = buildPlan('seatbelt', c), profile = join(c.base, 'profile.sb');
  assert.deepEqual(p.argv.slice(0, 4), ['/abs/sbx', '-f', profile, '/abs/env']);
  assert.equal(p.argv[4], '-i');
  assert.deepEqual(p.argv.slice(-2), ['/bin/echo', 'hi']);
  assert.deepEqual(p.argv.slice(5, -2).sort(), Object.entries(c.env).map(([k, v]) => `${k}=${v}`).sort());
  assert.deepEqual(p.env, c.launcherEnv);
  assert.equal(p.env.PATH, LAUNCHER_PATH);
  for (const k of ['FOO', 'EQ', 'PYTHONPATH', 'LD_PRELOAD', 'DYLD_INSERT_LIBRARIES', 'NODE_OPTIONS', 'SECRET']) assert.equal(k in p.env, false, k);
  assert.deepEqual(Object.keys(p.files), [profile]);
  assert.match(p.files[profile], /^\(version 1\)\n\(deny default\)/);
  assert.equal(existsSync(c.base), false);
});

test('buildPlan bwrap: argv[0] is the resolved absolute path; --clearenv first, then --setenv K V for the full env, all before the command; bwrap itself gets only the fixed env', () => {
  const c = ctx(USER, { ...BIN, bwrap: '/abs/bwrap' }), p = buildPlan('bwrap', c), a = p.argv;
  assert.equal(a[0], '/abs/bwrap');
  assert.equal(a[1], '--clearenv');
  const set = Object.fromEntries(a.flatMap((x, i) => (x === '--setenv' ? [[a[i + 1], a[i + 2]]] : [])));
  assert.deepEqual(set, c.env);
  assert.ok(a.lastIndexOf('--setenv') + 2 < a.indexOf('--'));
  assert.deepEqual(a.slice(-2), ['/bin/echo', 'hi']);
  assert.deepEqual(p.env, c.launcherEnv);
  assert.equal(p.env.PATH, LAUNCHER_PATH);
  for (const k of ['FOO', 'PYTHONPATH', 'LD_PRELOAD', 'NODE_OPTIONS', 'SECRET']) assert.equal(k in p.env, false, k);
});

test('buildPlan docker: argv[0] is the resolved absolute path; variables are -e flags for the container (the host PATH only if the caller passes --env PATH=); the CLI gets fixed PATH + DOCKER_* only', () => {
  const p = buildPlan('docker', ctx(USER, { ...BIN, docker: '/abs/docker' })), a = p.argv;
  assert.equal(a[0], '/abs/docker');
  for (const kv of ['FOO=bar', 'EQ=a=b', 'PYTHONPATH=/x']) assert.equal(a[a.indexOf(kv) - 1], '-e', kv);
  assert.equal(a.some(x => x.startsWith('PATH=')), false);
  assert.equal(buildPlan('docker', ctx({ PATH: '/p' })).argv.includes('PATH=/p'), true);
  assert.deepEqual(p.env, { PATH: LAUNCHER_PATH, DOCKER_HOST: 'unix:///d.sock' });
  assert.deepEqual(a.slice(-3), ['img', '/bin/echo', 'hi']);
  assert.equal(a[a.indexOf('--network') + 1], 'none');
});

test('docker stop runs the SAME resolved docker with the fixed env (a fake docker records how it was called)', () => {
  const d = mk(), rec = join(d, 'rec'), fake = join(d, 'docker');
  writeFileSync(fake, `#!/bin/sh\necho "$@" > "${rec}"\necho "$PATH" >> "${rec}"\nenv | grep -c '^FOO=' >> "${rec}"\n`, { mode: 0o755 });
  const p = buildPlan('docker', ctx(USER, { ...BIN, docker: fake }));
  p.stop();
  const [args, path, foo] = lines(readFileSync(rec, 'utf8'));
  assert.match(args, /^kill zt-sandbox-/);
  assert.equal(path, LAUNCHER_PATH);
  assert.equal(foo, '0');
});

// --- launchers are never found through PATH: fixed absolute candidates, each vetted (regular file, root/us, nothing writable by others on the way up) ---
const exe = (dir, name = 'bin') => { const f = join(dir, name); writeFileSync(f, '#!/bin/sh\nexit 0\n', { mode: 0o755 }); chmodSync(f, 0o755); return f; };

test('launcher candidates are fixed absolute paths per launcher', () => {
  assert.deepEqual(LAUNCHERS.bwrap, ['/usr/bin/bwrap', '/bin/bwrap']);
  assert.deepEqual(LAUNCHERS.docker, ['/usr/local/bin/docker', '/opt/homebrew/bin/docker', '/usr/bin/docker', '/Applications/OrbStack.app/Contents/MacOS/xbin/docker']);
  assert.deepEqual(LAUNCHERS['sandbox-exec'], ['/usr/bin/sandbox-exec']);
  assert.deepEqual(LAUNCHERS.env, ['/usr/bin/env']);
});

test('a fake bwrap or docker earlier on PATH is never chosen; only the fixed candidates can be', () => {
  const evil = mk();
  exe(evil, 'bwrap');
  exe(evil, 'docker');
  const saved = process.env.PATH;
  process.env.PATH = `${evil}:${saved}`;
  try {
    for (const name of ['bwrap', 'docker', 'sandbox-exec', 'env']) {
      const got = launcherBin(name);
      assert.ok(got === '' || LAUNCHERS[name].includes(got), `${name} -> ${got}`);
      assert.equal(got.startsWith(evil), false, name);
    }
    assert.equal(trustedBinary(['bwrap', 'docker']), '', 'bare names are not candidates');
  } finally { process.env.PATH = saved; }
});

test('trustedBinary accepts a root-owned system binary and walks the whole chain up to /', () => {
  assert.equal(trustedBinary(['/nonexistent/x', '/usr/bin/env']), '/usr/bin/env', 'first candidate that passes wins; missing ones are skipped');
  assert.equal(trustedBinary(['/bin/sh']), '/bin/sh');
});

test('trustedBinary rejects: a world- or group-writable dir anywhere up the chain, a writable file, another owner, a non-file, relative paths, symlinks into any of those', () => {
  const me = process.getuid(), mkdirs = (...parts) => { const d = join(mk(), ...parts); mkdirSync(d, { recursive: true }); return d; };
  const cases = {};
  const wDir = mkdirs('w'); exe(wDir); chmodSync(wDir, 0o777); cases['file in a world-writable dir'] = join(wDir, 'bin');
  const gDir = mkdirs('g'); exe(gDir); chmodSync(gDir, 0o775); cases['file in a group-writable dir'] = join(gDir, 'bin');
  const top = mkdirs('top', 'a', 'b'); exe(top); chmodSync(dirname(dirname(top)), 0o777); cases['world-writable GRANDPARENT'] = join(top, 'bin');
  const wFile = mkdirs('f'); exe(wFile); chmodSync(join(wFile, 'bin'), 0o777); cases['world-writable file'] = join(wFile, 'bin');
  const gFile = mkdirs('gf'); exe(gFile); chmodSync(join(gFile, 'bin'), 0o775); cases['group-writable file'] = join(gFile, 'bin');
  const asDir = mkdirs('dirbin', 'bin'); cases['a directory'] = asDir;
  cases['relative'] = 'usr/bin/env';
  cases['missing'] = join(mk(), 'nope');
  const evilTarget = mkdirs('t'); exe(evilTarget); chmodSync(evilTarget, 0o777);
  const linkDir = mkdirs('l'); symlinkSync(join(evilTarget, 'bin'), join(linkDir, 'bin')); cases['symlink to a file in a writable dir'] = join(linkDir, 'bin');
  const dirLink = mkdirs('dl'); symlinkSync(dirname(asDir), join(dirLink, 'bin')); cases['symlink to a directory'] = join(dirLink, 'bin');
  const loop = mkdirs('loop'); symlinkSync(join(loop, 'bin'), join(loop, 'bin')); cases['symlink loop'] = join(loop, 'bin');
  const viaDirLink = mkdirs('vd'); symlinkSync(evilTarget, join(viaDirLink, 'sub')); cases['path through a symlinked dir into a writable dir'] = join(viaDirLink, 'sub', 'bin');
  for (const [name, p] of Object.entries(cases)) assert.equal(trustedBinary([p], { uid: me }), '', name);
  // owner: ours but we claim to be someone else (and it is not root's): refused; root-owned system files still pass for any uid
  const mine = mkdirs('mine'); exe(mine);
  assert.equal(trustedBinary([join(mine, 'bin')], { uid: me + 1 }), '', 'owned by neither root nor the current user');
  assert.equal(trustedBinary(['/usr/bin/env'], { uid: me + 1 }), '/usr/bin/env');
});

test('probes use the vetted path and a fixed env: --check still works and never needs PATH', () => {
  const r = spawnSync(process.execPath, [RUN, '--check'], { encoding: 'utf8', env: { ...CLEAN_ENV, PATH: '/nonexistent-zt-path' } });
  assert.equal(r.stdout.trim() === BACKEND || BACKEND === 'none', true, `${r.stdout}${r.stderr}`);
});

test('PYTHONPATH works end to end inside the sandbox', real, async () => {
  const py = spawnSync('python3', ['-c', 'import sys;print(sys.executable)'], { encoding: 'utf8' }).stdout.trim();
  if (!py) return;
  const d = mk();
  writeFileSync(join(d, 'zt_mod.py'), 'X = 42\n');
  const r = await run(['--cwd', d, '--ro', dirname(dirname(realpathSync(py))), '--env', `PYTHONPATH=${d}`, '--', realpathSync(py), '-c', 'import zt_mod;print(zt_mod.X)']);
  assert.equal(r.stdout.trim(), '42', r.stderr);
});

// --- mount guard: what --cwd / --ro / --rw may expose or write. Checked in validate(), before anything is launched. ---
const HOME = realpathSync(userInfo().homedir);
// A plain tool dir inside home (like ~/.asdf). Made per run, so the test does not depend on what the host has installed.
const homeToolDir = () => { const d = mkdtempSync(join(HOME, '.zt-test-tool-')); made.push(d); return d; };
const CRED = ['.ssh', '.aws', '.gnupg', '.config/gcloud', '.azure', '.kube', '.docker', '.claude', '.netrc', '.npmrc', '.pypirc', 'Library/Keychains', '.cache/zt-review'];
// runs a marker-writing command with extra args in front; `ran` says whether it ever started
const attempt = async (args, env = {}) => {
  const d = mk(), marker = join(d, 'ran');
  const r = await run(['--cwd', d, '--rw', d, ...args, ...sh('echo x > "$0"', marker)], { ...LT, ...env });
  return { r, ran: existsSync(marker) };
};

test('--ro/--rw/--cwd may not equal, contain or lie inside ANY run dir (the per-user base, other runs, the resolved run, the marker target) or the marker dir; the command never runs', async () => {
  const runDir = mkRun(), otherRun = mkRun(), inside = join(runDir, 'ck'), target = mk(), marker = withMarker(target), mdir = marker.ZT_MARKER_DIR;
  mkdirSync(inside);
  mkdirSync(join(mdir, 'sub'));
  const link = join(mk(), 'link');
  symlinkSync(otherRun, link);
  const cases = {
    'the run dir': runDir, 'inside the run dir': inside, 'the per-user base': dirname(runDir), 'another run dir under the base': otherRun, 'inside another run': join(otherRun, 'x'),
    'a symlink to another run': link, 'the tmpdir': ISO, 'the marker target (outside the base)': target, 'the marker dir': mdir, 'inside the marker dir': join(mdir, 'sub'),
    'the marker dir parent': dirname(mdir), 'home': HOME, '/': '/',
  };
  for (const flag of ['--ro', '--rw', '--cwd']) {
    for (const [name, p] of Object.entries(cases)) {
      const { r, ran } = await attempt(['--run', runDir, flag, p], marker);
      assert.equal(r.code, 64, `${flag} ${name}: ${r.stderr}`);
      assert.match(r.stderr, new RegExp(`${flag} .* is refused`), `${flag} ${name}`);
      assert.equal(ran, false, `${flag} ${name}`);
    }
  }
  // the run dir is found the same way the ledger finds it: ZT_RUN_DIR and the marker count too
  for (const flag of ['--ro', '--rw']) {
    for (const [name, env] of Object.entries({ 'ZT_RUN_DIR': { ZT_RUN_DIR: runDir }, 'the marker': withMarker(runDir) })) {
      const { r, ran } = await attempt([flag, runDir], env);
      assert.equal(r.code, 64, `${flag} ${name}: ${r.stderr}`);
      assert.equal(ran, false, `${flag} ${name}`);
    }
  }
  // no run dir resolves at all: the per-user base is still protected (every run lives there)
  const { r, ran } = await attempt(['--ro', dirname(runDir)], {});
  assert.equal(r.code, 64, r.stderr);
  assert.equal(ran, false);
});

test('--rw of an unrelated dir still works with a run dir active, and the ledger line is written', real, async () => {
  const runDir = mkRun(), other = mk(), scratch = mk(), marker = join(other, 'ran');
  const r = await run(['--cwd', other, '--rw', other, '--ro', scratch, '--ro', HERE, '--run', runDir, ...sh('echo x > "$0"', marker)], LT);
  assert.equal(r.code, 0, r.stderr);
  assert.equal(existsSync(marker), true);
  assert.equal(rows(join(runDir, 'exec.jsonl')).length, 1);
});

test('--cwd/--ro/--rw may not equal or contain the home dir or /, nor equal, contain or lie inside a credential dir: validate refuses every one, wherever it exists', () => {
  const paths = {
    home: HOME, 'home with trailing slash': `${HOME}/`, 'home via ..': join(HOME, 'work', '..'), '/': '/', 'parent of home': dirname(HOME), '/etc/ssh': '/etc/ssh', 'inside /etc/ssh': '/etc/ssh/x',
    ...Object.fromEntries(CRED.flatMap(c => [[`~/${c}`, join(HOME, c)], [`inside ~/${c}`, join(HOME, c, 'deeper', 'x')]])),
    'parent of ~/.config/gcloud': join(HOME, '.config'), 'parent of ~/Library/Keychains': join(HOME, 'Library'), 'parent of ~/.cache/zt-review': join(HOME, '.cache'),
  };
  for (const flag of ['--cwd', '--ro', '--rw']) {
    for (const [name, p] of Object.entries(paths)) {
      const msg = usageOf(() => validate(parseArgs([flag, p, '--', '/bin/true'])));
      assert.match(msg ?? 'not refused', new RegExp(`^${flag} .* is refused`), `${flag} ${name}`);
    }
  }
});

test('credential and home mounts are refused at the CLI: exit 64 and the command never runs', async () => {
  for (const flag of ['--cwd', '--ro', '--rw']) {
    for (const p of [HOME, '/', join(HOME, '.ssh'), join(HOME, '.aws'), join(HOME, '.claude', 'projects'), '/etc/ssh', join(HOME, '.config'), join(HOME, 'Library')]) {
      const d = mk(), marker = join(d, 'ran');
      const r = await run(['--cwd', d, '--rw', d, flag, p, ...sh('echo x > "$0"', marker)], LT);
      assert.equal(r.code, 64, `${flag} ${p}: ${r.stderr}`);
      assert.match(r.stderr, /is refused/);
      assert.equal(existsSync(marker), false, `${flag} ${p}`);
    }
  }
});

test('a repo checkout, a venv and ~/.asdf inside home stay allowed for --ro; tmp scratch dirs are allowed for --rw', async () => {
  for (const [flag, p] of [['--ro', HERE], ['--ro', nodeRoot], ['--ro', homeToolDir()], ['--ro', mk()], ['--rw', mk()]]) {
    assert.doesNotThrow(() => validate(parseArgs(['--cwd', mk(), flag, p, '--', '/bin/true'])), `${flag} ${p}`);
  }
  const r = await run(['--cwd', mk(), '--ro', HERE, '--ro', nodeRoot, '--', process.execPath, '-e', "console.log(require('fs').readdirSync(process.argv[1]).includes('sandbox-run.mjs'))", HERE], LT);
  if (BACKEND !== 'none') assert.equal(r.stdout.trim(), 'true', r.stderr);
});

const TMPMSG = /writes are allowed only under the system temp dir/;

test('--rw is an allow-list: only below the system temp dir (os.tmpdir(), /tmp, /private/tmp, by realpath); home, repos, rc files, LaunchAgents, /usr/local... are refused', () => {
  const tmpRoot = realpathSync(tmpdir());
  const refused = {
    '~/anything': join(HOME, 'anything'), 'a repo checkout in home': HERE, '~/Library/LaunchAgents': join(HOME, 'Library', 'LaunchAgents'), '~/.local/bin': join(HOME, '.local', 'bin'), '~/bin': join(HOME, 'bin'),
    '~/.zshrc': join(HOME, '.zshrc'), '~/.bashrc': join(HOME, '.bashrc'), '~/.gitconfig': join(HOME, '.gitconfig'), '~/.config/git': join(HOME, '.config', 'git'),
    '/usr/local': '/usr/local', '/opt/homebrew': '/opt/homebrew', '/etc': '/etc', 'the tmp root itself': tmpRoot, '/tmp itself': '/tmp', '/private': '/private',
  };
  for (const [name, p] of Object.entries(refused)) {
    const msg = usageOf(() => validate(parseArgs(['--cwd', mk(), '--rw', p, '--', '/bin/true'])));
    assert.match(msg ?? 'not refused', /^--rw .* is refused/, name);
    if (!/overlaps|home dir/.test(msg)) assert.match(msg, TMPMSG, name); // /etc and ~/.config/git overlap a credential dir on some hosts; the rest is the allow-list
  }
  assert.match(usageOf(() => validate(parseArgs(['--rw', join(HOME, 'anything'), '--', '/bin/true']))), TMPMSG);
});

test('--rw outside the temp dir is refused at the CLI: exit 64 and the command never runs; --ro of the same places is not affected by this rule', async () => {
  for (const p of [join(HOME, 'anything'), HERE, join(HOME, 'Library', 'LaunchAgents'), '/usr/local']) {
    const { r, ran } = await attempt(['--rw', p]);
    assert.equal(r.code, 64, `${p}: ${r.stderr}`);
    assert.match(r.stderr, TMPMSG);
    assert.equal(ran, false, p);
  }
  assert.doesNotThrow(() => validate(parseArgs(['--cwd', mk(), '--ro', HERE, '--ro', '/usr/local', '--', '/bin/true'])));
});

test('--rw: a symlink in tmp that points into home (or at a repo) is judged by where it lands: refused; one pointing at a tmp dir is fine', () => {
  const lnk = target => { const l = join(mk(), 'l'); symlinkSync(target, l); return l; };
  const tool = homeToolDir();
  for (const target of [tool, HERE, HOME, '/usr/local']) {
    assert.match(usageOf(() => validate(parseArgs(['--rw', lnk(target), '--', '/bin/true']))) ?? 'not refused', /^--rw .* is refused/, target);
  }
  assert.match(usageOf(() => validate(parseArgs(['--rw', lnk(tool), '--', '/bin/true']))), TMPMSG);
  assert.doesNotThrow(() => validate(parseArgs(['--rw', lnk(mk()), '--', '/bin/true'])));
});

test('/tmp and /private/tmp count as the temp dir', () => {
  const d = mkdtempSync('/tmp/zt-test-'); // real /tmp, whatever TMPDIR says
  made.push(d);
  assert.doesNotThrow(() => validate(parseArgs(['--rw', d, '--', '/bin/true'])));
  // /private/tmp exists only on macOS (where /tmp links to it); elsewhere there is no such path to mount.
  if (existsSync('/private/tmp')) assert.doesNotThrow(() => validate(parseArgs(['--rw', join('/private/tmp', d.split('/').pop()), '--', '/bin/true'])));
});

test('writableRoots: a TMPDIR the caller points into or over home (an agent can export it) is dropped; real temp dirs are kept', () => {
  const home = '/zt-fake-home/user'; // outside ISO, so the real temp dirs do not overlap it
  assert.ok(writableRoots(home, ISO).includes(realpathSync(ISO)));
  for (const evil of [home, join(home, 'work'), join(home, '.ssh'), dirname(home), '/']) {
    const kept = writableRoots(home, evil);
    assert.equal(kept.some(r => r === home || r.startsWith(`${home}/`) || home.startsWith(`${r}/`)), false, evil);
  }
});

test('a TMPDIR pointing into home does not widen --rw: still refused, command never runs', async () => {
  for (const evil of [HOME, join(HOME, 'work')]) {
    const { r, ran } = await attempt(['--rw', join(HOME, 'work', 'zt-nonexistent-scratch')], { TMPDIR: evil });
    assert.equal(r.code, 64, `TMPDIR=${evil}: ${r.stderr}`);
    assert.match(r.stderr, /is refused/);
    assert.equal(ran, false);
  }
});

// --- second layer: a writable mount over a git checkout lets code plant hooks and config that the host later runs ---
const git = (cwd, ...args) => spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });
const GITMSG = /git checkout .*git archive copy/;
function repos() {
  const repo = mk(), parent = mk(), wt = mk(), copy = mk();
  git(repo, 'init', '-q');
  mkdirSync(join(repo, 'src'));
  writeFileSync(join(repo, 'src', 'a.txt'), 'a\n');
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'x');
  writeFileSync(join(wt, '.git'), `gitdir: ${join(repo, '.git', 'worktrees', 'wt')}\n`); // what `git worktree add` leaves: a .git FILE
  mkdirSync(join(parent, 'a', 'b'), { recursive: true });
  git(join(parent, 'a', 'b'), 'init', '-q');
  spawnSync('sh', ['-c', 'git -C "$0" archive HEAD | tar -x -C "$1"', repo, copy], { encoding: 'utf8' });
  return { repo, parent, wt, copy };
}

test('--rw over a git checkout is refused: the repo, a subdir, its .git, a worktree (.git file), a parent that contains a repo; a git archive copy is allowed', async () => {
  const { repo, parent, wt, copy } = repos();
  assert.equal(existsSync(join(copy, 'src', 'a.txt')), true, 'the archive copy has the files');
  assert.equal(existsSync(join(copy, '.git')), false, 'and no .git');
  const refused = { 'the repo': repo, 'a subdir of the repo': join(repo, 'src'), 'a not-yet-existing subdir': join(repo, 'src', 'new'), 'its .git': join(repo, '.git'), 'inside .git': join(repo, '.git', 'hooks'), 'a worktree (.git file)': wt, 'a parent that contains a repo': parent };
  for (const [name, p] of Object.entries(refused)) {
    assert.match(usageOf(() => validate(parseArgs(['--cwd', mk(), '--rw', p, '--', '/bin/true']))) ?? 'not refused', GITMSG, name);
  }
  assert.doesNotThrow(() => validate(parseArgs(['--rw', copy, '--', '/bin/true'])));
  assert.doesNotThrow(() => validate(parseArgs(['--rw', join(copy, 'src'), '--', '/bin/true'])));
  assert.doesNotThrow(() => validate(parseArgs(['--ro', repo, '--', '/bin/true'])), 'reading a repo is fine');
  for (const p of [repo, join(repo, '.git'), wt]) { // and the real thing: the command never runs
    const { r, ran } = await attempt(['--rw', p]);
    assert.equal(r.code, 64, `${p}: ${r.stderr}`);
    assert.match(r.stderr, GITMSG);
    assert.equal(ran, false, p);
  }
});

test('findGit: ancestors up to (not including) home, descendants within a limit; node_modules and symlinks are not walked; too big = unverifiable = refused', () => {
  const NOHOME = { home: '/nonexistent-home' };
  const root = realpathSync(mk());
  assert.equal(findGit(root, NOHOME), '');
  mkdirSync(join(root, 'a', 'b', 'c'), { recursive: true });
  mkdirSync(join(root, 'node_modules', 'pkg', '.git'), { recursive: true });
  symlinkSync(realpathSync(HERE), join(root, 'link-to-a-repo-dir'));
  assert.equal(findGit(root, NOHOME), '', 'node_modules and symlinks are skipped');
  mkdirSync(join(root, 'a', 'b', 'c', '.git'));
  assert.equal(findGit(root, NOHOME), join(root, 'a', 'b', 'c', '.git'));
  assert.equal(findGit(join(root, 'a', 'b', 'c', 'deeper'), NOHOME), join(root, 'a', 'b', 'c', '.git'), 'ancestor');
  assert.equal(findGit(join(root, 'a', 'b', 'c', 'deeper'), { home: join(root, 'a', 'b', 'c') }), '', 'the walk up stops before home');
  const big = realpathSync(mk());
  for (let i = 0; i < 10; i++) mkdirSync(join(big, `d${i}`));
  assert.equal(findGit(big, { ...NOHOME, max: 3 }), '?');
  assert.equal(findGit(big, { ...NOHOME, max: 50 }), '');
  assert.match(usageOf(() => checkMounts({ cwd: mk(), rw: [big] }, { home: '/nonexistent-home', tmpRoots: [realpathSync(ISO)], gitScanMax: 3 })), /too many directories/);
});

test('checkMounts with a fake home: symlinks cannot dodge it; ro of repo/venv/.asdf passes, rw only below the temp roots; every run dir and the marker dir are off limits for ro and rw', () => {
  const home = realpathSync(mk()), base = realpathSync(mk()), runDir = join(base, 'run1'), otherRun = join(base, 'run2'), markerDir = realpathSync(mk()), markerTarget = realpathSync(mk());
  const scratch = realpathSync(mk()), tmpRoots = [scratch];
  mkdirSync(runDir);
  mkdirSync(otherRun);
  const ctx = { home, base, runDir, markerDir, markerTarget, tmpRoots };
  for (const c of [...CRED.filter(x => !/netrc|npmrc|pypirc/.test(x)), 'repo', 'venv/bin', '.asdf/installs/python/3.12', 'work/proj']) mkdirSync(join(home, c), { recursive: true });
  mkdirSync(join(scratch, 'copy'));
  const lnk = target => { const l = join(mk(), 'l'); symlinkSync(target, l); return l; };
  symlinkSync(join(home, '.ssh'), join(home, 'repo', 'k')); // a link planted inside an allowed dir
  const check = (kind, p) => usageOf(() => checkMounts({ cwd: kind === 'cwd' ? p : mk(), ro: kind === 'ro' ? [p] : [], rw: kind === 'rw' ? [p] : [] }, ctx));
  const refusedPaths = {
    '.ssh': join(home, '.ssh'), 'link to .ssh': lnk(join(home, '.ssh')), 'link inside .claude': lnk(join(home, '.claude')), 'link to home': lnk(home), 'link to /': lnk('/'),
    'link to .config (parent of gcloud)': lnk(join(home, '.config')), 'nested link .ssh via repo': join(home, 'repo', 'k'), 'home': home,
    'base': base, 'run1': runDir, 'inside run1': join(runDir, 'x', 'y'), 'run2 (not the resolved one)': otherRun, 'parent of base': dirname(base), 'link to base': lnk(base), 'link to run2': lnk(otherRun),
    'marker dir': markerDir, 'inside marker dir': join(markerDir, 'x'), 'link to marker dir': lnk(markerDir), 'marker target': markerTarget, 'link to marker target': lnk(markerTarget),
  };
  const allowedRo = { repo: join(home, 'repo'), venv: join(home, 'venv'), '.asdf': join(home, '.asdf'), 'python install': join(home, '.asdf/installs/python/3.12'), 'work/proj': join(home, 'work/proj'), 'link to repo': lnk(join(home, 'repo')), 'scratch copy': join(scratch, 'copy'), 'sibling of base': `${base}-copy` };
  for (const kind of ['cwd', 'ro', 'rw']) {
    for (const [name, p] of Object.entries(refusedPaths)) assert.match(check(kind, p) ?? 'not refused', /is refused/, `${kind}: ${name}`);
  }
  for (const kind of ['cwd', 'ro']) for (const [name, p] of Object.entries(allowedRo)) assert.equal(check(kind, p), null, `${kind}: ${name}`);
  // rw: only below a temp root (strictly), by realpath
  for (const [name, p] of Object.entries({ 'scratch copy': join(scratch, 'copy'), 'new dir in scratch': join(scratch, 'new', 'deeper'), 'link to a scratch dir': lnk(join(scratch, 'copy')) })) assert.equal(check('rw', p), null, `rw: ${name}`);
  for (const [name, p] of Object.entries({ repo: join(home, 'repo'), venv: join(home, 'venv'), '.asdf': join(home, '.asdf'), 'work/proj': join(home, 'work/proj'), 'the temp root itself': scratch, 'link to repo': lnk(join(home, 'repo')), 'sibling of base': `${base}-copy` })) {
    assert.match(check('rw', p) ?? 'not refused', TMPMSG, `rw: ${name}`);
  }
  // reading evidence is refused too (ledgers hold command output)
  assert.match(check('ro', runDir), /is refused/);
});
