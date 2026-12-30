// Shared by sandbox-run.test.mjs and sandbox-run.mounts.test.mjs: a clean env, a private temp dir, the real backend of this host and run-dir helpers.
import { after } from 'node:test';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(dirname(fileURLToPath(import.meta.url)));
export const RUN = join(HERE, 'sandbox-run.mjs');
// the active marker lives in ZT_MARKER_DIR (see runctx.mjs): point it at a dir that does not exist so a live marker on this host can never
// make these tests write into a real run's ledger
export const ISO = realpathSync(mkdtempSync(join(tmpdir(), 'zt-test-iso-'))); // the real path: bwrap binds --rw and --cwd at their real paths, so a linked TMPDIR (run-tests.mjs --linked-tmp) would hide them
process.env.ZT_MARKER_DIR = join(ISO, 'no-marker');
// vars the tool refuses to start with (see checkToolEnv): stripped here so a host that sets one cannot fail the whole suite
export const POISON = ['LD_PRELOAD', 'LD_LIBRARY_PATH', 'LD_AUDIT', 'DYLD_INSERT_LIBRARIES', 'DYLD_LIBRARY_PATH', 'DYLD_FRAMEWORK_PATH', 'NODE_OPTIONS', 'NODE_PATH', 'NODE_EXTRA_CA_CERTS', 'BASH_ENV', 'ENV', 'PERL5OPT', 'RUBYOPT', 'PYTHONSTARTUP', 'PYTHONHOME'];
export const { ZT_SANDBOX_FORCE: _f, ZT_SANDBOX_MODE: _m, ZT_RUN_DIR: _r, ...CLEAN_ENV } = Object.fromEntries(Object.entries(process.env).filter(([k]) => !POISON.includes(k)));
export const run = (args, env = {}) => new Promise(resolve => {
  const t0 = Date.now(), p = spawn(process.execPath, [RUN, ...args], { env: { ...CLEAN_ENV, ...env } });
  let stdout = '', stderr = '';
  p.stdout.on('data', d => (stdout += d));
  p.stderr.on('data', d => (stderr += d));
  p.on('close', code => resolve({ code, stdout, stderr, ms: Date.now() - t0 }));
});
// unresolved on purpose: tmpdir() is /var/... on macOS, a symlink into /private, which the runner must resolve itself.
// Under ISO: --rw is allowed only below the system temp dir, and ISO is below it, also for the runs that set TMPDIR=ISO.
export const made = [];
export const mk = () => { const d = mkdtempSync(join(ISO, 'zt-test-')); made.push(d); return d; };
after(() => [...made, ISO].forEach(d => rmSync(d, { recursive: true, force: true })));
export const sh = (script, ...args) => ['--', '/bin/sh', '-c', script, ...args];
export const lines = s => s.split('\n').filter(Boolean);
export const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
export const gone = async pids => { for (let i = 0; i < 20 && pids.some(alive); i++) await new Promise(r => setTimeout(r, 50)); return !pids.some(alive); };
// bwrap runs the command in its own pid namespace, so a pid the command prints is not a host pid: look for its unique argv on the host instead.
export const hostRuns = token => spawnSync('ps', ['-A', '-o', 'args='], { encoding: 'utf8' }).stdout.split('\n').some(l => l.includes(token));
export const goneEverywhere = async (token, pids) => {
  for (let i = 0; i < 20 && hostRuns(token); i++) await new Promise(r => setTimeout(r, 50));
  return !hostRuns(token) && (BACKEND === 'bwrap' || gone(pids));
};
export const sleepToken = () => `31.${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`; // a sleep long past the 1 s timeout, findable by its exact argument
export const nodeRoot = dirname(dirname(realpathSync(process.execPath)));

export const probe = spawnSync(process.execPath, [RUN, '--check'], { encoding: 'utf8', env: CLEAN_ENV });
export const BACKEND = probe.status === 0 ? probe.stdout.trim() : probe.status === 86 ? 'none' : 'broken';
export const real = BACKEND === 'none' ? { skip: 'no sandbox backend on this host (--check says none)' } : {};

// --- ledger: RUN/exec.jsonl, written by the runner after every command. Real backend only (the runner has no other mode). ---
// runctx.mjs trusts a run dir only if it is ours and closed to other users, AND (for --run / ZT_RUN_DIR) it lives under <tmpdir>/zt-review-<uid>/ or is
// the marker's own target. The runner's tmpdir() is ISO here, so BASE is the approved base; mkRun makes a 0700 run dir in it.
export const LT = { TMPDIR: ISO };
export const BASE = join(ISO, `zt-review-${process.getuid()}`);
mkdirSync(BASE, { mode: 0o700 });
export const mkRun = () => mkdtempSync(join(BASE, 'r-'));
export const rows = f => lines(readFileSync(f, 'utf8')).map(l => JSON.parse(l));
export const yes = n => sh(`yes 0123456789abcdef | head -c ${n}`);
// a per-user marker dir (0700) holding .active (0600) that names runDir; ageH backdates its mtime. Returns the env that selects it.
export const withMarker = (runDir, ageH = 0, { dirMode = 0o700, fileMode = 0o600 } = {}) => {
  const md = join(mk(), 'marker'), f = join(md, '.active');
  mkdirSync(md, { mode: 0o700 });
  writeFileSync(f, `${runDir}\nsecond line is ignored\n`, { mode: 0o600 });
  chmodSync(f, fileMode);
  chmodSync(md, dirMode);
  if (ageH) { const t = new Date(Date.now() - ageH * 3600e3); utimesSync(f, t, t); }
  return { ZT_MARKER_DIR: md };
};
export const mode = f => statSync(f).mode & 0o777;
