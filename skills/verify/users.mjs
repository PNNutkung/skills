// Many users at once (ADR 0052): who uses an item, the server that a run needs, and the runs of 1, 5 and 20 users at the same time.
import { spawn } from 'node:child_process';
import { judge } from './expect.mjs';
import { memoryWatch } from './meter.mjs';
import { liveGroups, runCommand } from './runner.mjs';
import { nonEmpty, sentence } from './real.mjs';

export const LEVELS = [1, 5, 20];
const LEVEL_MAX = 200, READY_SEC = 30, READY_EVERY_MS = 50, FIRST_SEC = 2, STOP_MS = 5000, GONE_MS = 1000;
const FLUSH = new URL('./flush.mjs', import.meta.url).href;
const NEVER = new Set(['production', 'prod', 'live']);
const PROFILE_KEYS = ['before', 'prepare', 'once'], ACCEPT_KEYS = ['slower', 'users'];
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

/** -> errors: the server that an entry needs; this holds with every flag, because its command cannot work without it. */
export const checkService = ({ id, service }) => (service === undefined || (nonEmpty(service?.run) && nonEmpty(service.ready)) ? [] : [`${id}: service needs run (starts the server) and ready (exits 0 when it answers)`]);

/** -> errors: users or alone, the server, the profile settings and the accepted answers of one local run entry. */
export function checkUse(e, { answers = {} } = {}) {
  if (e?.kind !== 'run') return e?.users === undefined ? [] : [`${e.id}: users need a local run: verify.mjs starts them itself, on this machine or a test system`];
  const { id, users, alone, service, profile, accept } = e, errors = [];
  const many = users !== undefined;
  if (many && alone !== undefined) errors.push(`${id}: give users or alone, not both: take out the one that does not fit`);
  else if (many ? !isObject(users) : !sentence(alone)) errors.push(`${id}: say who uses it: users: { check } when people share a file, a database or a server, or alone: "<why one person at a time>"`);
  if (isObject(users)) {
    const levels = users.levels ?? LEVELS;
    if (e.flag !== undefined || e.perf !== undefined) errors.push(`${id}: users cannot share an entry with flag or perf`);
    if (NEVER.has(String(e.env ?? '').trim().toLowerCase())) errors.push(`${id}: many users at once never run on "${e.env}": use this machine or a test system`);
    if (!Array.isArray(levels) || !levels.length || !levels.every((n, i) => Number.isInteger(n) && n >= 1 && n <= LEVEL_MAX && (i === 0 || n > levels[i - 1]))) errors.push(`${id}: users.levels must be rising whole numbers from 1 to ${LEVEL_MAX}`);
    if (!nonEmpty(users.check)) errors.push(`${id}: users.check is missing: a command that shows that the data is right after the runs`);
    if (service !== undefined && !nonEmpty(users.alive)) errors.push(`${id}: users.alive is missing: a command that shows that the system still answers`);
  }
  errors.push(...checkService(e));
  if (profile !== undefined) {
    if (!isObject(profile) || !Object.entries(profile).every(([k, v]) => PROFILE_KEYS.includes(k) && nonEmpty(v))) errors.push(`${id}: profile takes before, prepare or once, each a text`);
    else if (profile.once !== undefined && !sentence(profile.once)) errors.push(`${id}: profile.once needs the reason why it cannot run again`);
  }
  for (const k of ACCEPT_KEYS) if (accept?.[k] !== undefined && !(/^A\d+$/.test(accept[k]) && nonEmpty(answers[accept[k]]))) errors.push(`${id}: accept.${k} ${accept[k]} is not in answers.md`);
  return errors;
}

/** The nearest-rank percentile: always one of the numbers. */
export function percentile(numbers, p) {
  const s = [...numbers].sort((a, b) => a - b);
  return s[Math.max(0, Math.ceil((p / 100) * s.length) - 1)];
}

const lastLine = text => String(text).trim().split('\n').at(-1);

/** Starts the server of an entry in its own process group, waits until `ready` exits 0, runs fn({ pid }) and stops only that group. No service: only fn. */
export async function withService(service, { cwd, env, readySec = READY_SEC }, fn) {
  if (!service) return fn({});
  // a server that writes its run counts must do so when it is stopped (flush.mjs)
  const own = env.NODE_V8_COVERAGE ? { ...env, NODE_OPTIONS: `${env.NODE_OPTIONS ?? ''} --import=${FLUSH}`.trim() } : env;
  const plain = { ...env, NODE_V8_COVERAGE: undefined }; // the check that the server is up is no use of the product: it proves no case. The key stays: Node passes its own value on when it is not there
  const isReady = async (sec = readySec) => (await runCommand(service.ready, { cwd, env: plain, timeoutSec: sec })).code === 0;
  // an answer now comes from another server, maybe with old code; a command that waits for the server gets a short time here
  if (await isReady(Math.min(FIRST_SEC, readySec))) throw new Error(`something answers before the service starts, so this run would test the wrong server: stop it, or use another port: ${service.ready}`);
  const p = spawn('bash', ['-c', service.run], { cwd, env: own, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  liveGroups.add(p.pid);
  let output = '', ended = false, failed = true;
  const add = c => { output = (output + c).slice(-4000); };
  p.stdout.on('data', add);
  p.stderr.on('data', add);
  const closed = new Promise(done => { p.on('close', () => { ended = true; done(true); }); p.on('error', e => { add(e.message); ended = true; done(true); }); });
  const kill = sig => { try { process.kill(-p.pid, sig); } catch { /* the group is gone */ } };
  const closedIn = ms => { let timer; return Promise.race([closed, new Promise(done => { timer = setTimeout(done, ms, false); })]).finally(() => clearTimeout(timer)); };
  try {
    const until = Date.now() + readySec * 1000;
    while (!(await isReady())) {
      if (ended && await isReady()) break; // it left something that answers: named below
      if (ended) throw new Error(`the service ended before it was ready: ${lastLine(output)}`);
      if (Date.now() > until) throw new Error(`the service was not ready in ${readySec} s: ${service.ready}`);
      await new Promise(done => { setTimeout(done, READY_EVERY_MS); });
    }
    await new Promise(done => { setImmediate(done); }); // both can have ended in the same turn of the event loop
    if (ended) throw new Error(`the service ended although it answers: it still runs, so stop it by hand, then start it in the foreground, so that verify can stop it: ${service.run}`);
    const result = await fn({ pid: p.pid });
    failed = false;
    return result;
  } finally {
    kill('SIGTERM');
    const inTime = await closedIn(STOP_MS);
    kill('SIGKILL'); // also a child that outlived the shell
    liveGroups.delete(p.pid);
    if (!inTime && !(await closedIn(GONE_MS))) {
      p.stdout.destroy();
      p.stderr.destroy();
      if (!failed) throw new Error(`the service left a process that verify cannot stop: stop it by hand, then start it in the foreground, without setsid or a daemon option: ${service.run}`);
    }
  }
}

/** One number of users: every user at the same time, then the data check and the sign of life. -> { ms, peakMb, errors, why } */
async function runLevel(e, n, { cwd, env, timeoutSec, titles }) {
  const all = { ...env, VERIFY_USERS: String(n) }, side = cmd => runCommand(cmd, { cwd, env: all, timeoutSec });
  if (e.users.reset) { const r = await side(e.users.reset); if (r.code !== 0) return { why: `users.reset failed: ${lastLine(r.output)}` }; }
  return withService(e.service, { cwd, env: all }, async ({ pid }) => {
    const watch = memoryWatch();
    if (pid) watch.groups.add(pid);
    const runs = await Promise.all(Array.from({ length: n }, (_, i) => runCommand(e.run, { cwd, env: { ...all, VERIFY_USER: String(i + 1) }, timeoutSec, onStart: g => watch.groups.add(g) })));
    const peakMb = await watch.stop();
    const bad = runs.map(r => ({ r, j: judge({ ...e, number: undefined }, r, { titles }) })).filter(x => !x.j.pass);
    const why = [];
    if (bad.length) why.push(`${bad.length} of ${n} got an error: ${lastLine(bad[0].r.output) || bad[0].j.why[0]}`);
    if (e.users.alive) { const r = await side(e.users.alive); if (r.code !== 0) why.push(`the system does not answer after the run: ${lastLine(r.output) || `exit ${r.code}`}`); }
    const check = await side(e.users.check);
    if (check.code !== 0) why.push(`the data is wrong: ${lastLine(check.output) || `exit ${check.code}`}`);
    return { ms: runs.map(r => r.ms), peakMb, errors: bad.length, why: why.join('; ') };
  });
}

const ms = x => `${Math.round(x)} ms`;

/** -> { pass, why, extra }: the levels in rising order, up to the first one that fails. */
export async function runUsers(e, { cwd, env, timeoutSec, titles }) {
  const parts = [], levels = e.users.levels ?? LEVELS;
  let why = [];
  for (const n of levels) {
    let r;
    try { r = await runLevel(e, n, { cwd, env, timeoutSec, titles }); } catch (err) { r = { why: err.message }; }
    parts.push(!r.ms ? `${n}: not run` : `${n}: p50 ${ms(percentile(r.ms, 50))}, p95 ${ms(percentile(r.ms, 95))}, ${Math.round(r.peakMb)} MB, errors ${r.errors}`);
    if (r.why) { why = [`${n} users: ${r.why}`]; break; }
  }
  const extra = [`users: ${parts.join(' | ')}`];
  if (why.length && e.accept?.users) { extra.push(`users accepted: ${e.accept.users} (${why[0]})`); why = []; }
  return { pass: !why.length, why, extra };
}
