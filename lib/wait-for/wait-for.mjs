#!/usr/bin/env node
// Waits on one state and ends as soon as it is reached (ADR 0030): a file exists, a process ended, a shell test exits 0, or every check run of a
// commit is completed. The poll loop is in node, so no shell sleep is needed to wait. Run it in the background (Bash run_in_background) or in Monitor.
//   node lib/wait-for/wait-for.mjs --file <path> | --pid <n> | --cmd '<shell test>' | --ci <sha>  [--timeout S] [--every S] [--cwd DIR]
// --timeout: seconds, default 600. --every: seconds between checks, default 2 (--ci: 15). --ci reads repos/{owner}/{repo}/commits/<sha>/check-runs
// through `gh api`, the REST call skills/verify/ci.mjs uses; a list that is still empty counts as not done.
// Prints one JSON line: {ok: true, state, seconds} or {ok: false, why}. Exit 0 reached, 1 timeout, 2 usage error. Node 22+, no dependencies.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

export class UsageError extends Error {}
export const USAGE = "usage: wait-for.mjs --file <path> | --pid <n> | --cmd '<shell test>' | --ci <sha> [--timeout S] [--every S] [--cwd DIR]";
const STATES = ['file', 'pid', 'cmd', 'ci'];
const TIMEOUT_S = 600;
const EVERY_S = 2;
const EVERY_CI_S = 15;
const GH_TIMEOUT_MS = 30000;

export const defaultGh = (args, cwd) => execFileSync('gh', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: GH_TIMEOUT_MS });

const lastLine = e => String(e?.stderr || e?.message || e).trim().split('\n').pop();

// each check -> { done, note? }; note says why it is not done yet
function fileCheck(path, cwd) {
  return () => ({ done: existsSync(resolve(cwd, path)) });
}
function pidCheck(pid) {
  return () => {
    try { process.kill(pid, 0); return { done: false }; } catch (e) { return { done: e.code !== 'EPERM' }; }
  };
}
// the shell test runs in its own process group, stopped at the deadline
function cmdCheck(cmd, cwd, deadline) {
  return () => new Promise(done => {
    const p = spawn('sh', ['-c', cmd], { cwd, stdio: 'ignore', detached: true });
    let stopped = false;
    const timer = setTimeout(() => { stopped = true; try { process.kill(-p.pid, 'SIGKILL'); } catch { /* gone */ } }, Math.max(0, deadline() - Date.now()));
    p.on('error', e => { clearTimeout(timer); done({ done: false, note: `cannot start sh: ${e.message}` }); });
    p.on('close', code => { clearTimeout(timer); done(stopped ? { done: false, stopped } : { done: code === 0, note: `last exit ${code}` }); });
  });
}
function ciCheck(sha, cwd, gh) {
  return () => {
    let list;
    try {
      list = JSON.parse(gh(['api', `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=100`], cwd)).check_runs;
      if (!Array.isArray(list)) throw new Error('no check_runs in the answer');
    } catch (e) { return { done: false, note: `gh api failed: ${lastLine(e)}` }; }
    if (!list.length) return { done: false, note: 'no check runs yet' };
    const open = list.filter(r => r?.status !== 'completed').length;
    return open ? { done: false, note: `${open} of ${list.length} check runs not completed` } : { done: true, state: `ci ${sha}: ${list.length} check runs completed` };
  };
}

const seconds = (v, name, min) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || (min > 0 && v === 0)) throw new UsageError(`${name} must be a number of seconds${min > 0 ? ' above 0' : ', 0 or more'}`);
  return v;
};

/**
 * Waits on one state: file (exists), pid (ended), cmd (a shell test exits 0) or ci (every check run of the commit completed).
 * timeout and every in seconds; gh(args, cwd) -> stdout is injectable for tests.
 * -> {ok: true, state, seconds} as soon as the state is reached, or {ok: false, why} at the timeout. Throws UsageError on bad options.
 */
export async function waitFor({ file, pid, cmd, ci, timeout = TIMEOUT_S, every, cwd = process.cwd(), gh = defaultGh } = {}) {
  const given = STATES.filter(k => ({ file, pid, cmd, ci })[k] !== undefined);
  if (given.length !== 1) throw new UsageError('give one of --file, --pid, --cmd or --ci');
  seconds(timeout, '--timeout', 0);
  seconds(every ??= ci !== undefined ? EVERY_CI_S : EVERY_S, '--every', 1e-9);
  for (const [k, v] of Object.entries({ file, cmd, ci })) if (v !== undefined && (typeof v !== 'string' || v === '')) throw new UsageError(`--${k} needs a value`);
  if (pid !== undefined && !(Number.isInteger(pid) && pid > 0)) throw new UsageError('--pid must be a whole number above 0');
  const start = Date.now();
  const deadline = start + timeout * 1000;
  const [what, check] = file !== undefined ? [`file ${file} exists`, fileCheck(file, cwd)]
    : pid !== undefined ? [`pid ${pid} ended`, pidCheck(pid)]
      : cmd !== undefined ? [`cmd ${cmd} exits 0`, cmdCheck(cmd, cwd, () => deadline)]
        : [`ci ${ci}: every check run completed`, ciCheck(ci, cwd, gh)];
  let note;
  for (;;) {
    const r = await check();
    if (r.done) return { ok: true, state: r.state ?? what, seconds: Math.round((Date.now() - start) / 100) / 10 };
    // a shell test stopped at the deadline says nothing new: keep the note of the last one that ended
    note = r.stopped ? (note ?? 'stopped at the timeout') : r.note;
    const left = deadline - Date.now();
    if (left <= 0) return { ok: false, why: `timeout after ${timeout} s: ${what} was not reached${note ? `: ${note}` : ''}` };
    await delay(Math.min(every * 1000, left));
  }
}

const NUMBERS = new Set(['pid', 'timeout', 'every']);
const OPTIONS = new Set([...STATES, 'timeout', 'every', 'cwd']);
/** argv -> the options of waitFor; numbers as Number (NaN when not a number: waitFor refuses it). Throws UsageError. */
export function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].startsWith('--') ? argv[i].slice(2) : null;
    if (!key || !OPTIONS.has(key)) throw new UsageError(`unknown argument ${argv[i]}`);
    if (i + 1 >= argv.length) throw new UsageError(`--${key} needs a value`);
    const v = argv[++i];
    out[key] = NUMBERS.has(key) ? (v.trim() === '' ? NaN : Number(v)) : v;
  }
  return out;
}

/** The CLI: -> exit code; writes one JSON line (or the usage for --help) to out. */
export async function main(argv, out = s => process.stdout.write(s)) {
  if (argv.includes('--help') || argv.includes('-h')) { out(`${USAGE}\n`); return 0; }
  try {
    const r = await waitFor(parseArgs(argv));
    out(`${JSON.stringify(r)}\n`);
    return r.ok ? 0 : 1;
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    out(`${JSON.stringify({ ok: false, why: `${e.message}; ${USAGE}` })}\n`);
    return 2;
  }
}

let isMain = false;
try { isMain = !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { /* not the main script */ }
if (isMain) process.exitCode = await main(process.argv.slice(2));
