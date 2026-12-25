// The results of a mutation gate while it runs, and the lock of its run folder (ADR 0042 A5, A6).
// RUN/mutation.partial.jsonl: one line per event, {"mac", "e"}. Each gate run appends a start line (what the verdicts rest on) and then one line per verdict, so a
// gate that was stopped goes on from there. mac is an HMAC with the run's key: a line that was cut off, edited or written by something else is left out,
// and only that mutant runs again. RUN/mutation.lock: the process that runs the gate; it is made whole by a hard link, so it is never seen half written.
import { execFileSync } from 'node:child_process';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { appendFileSync, linkSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const drop = file => rmSync(file, { force: true }); // gone already is fine
const PARTIAL = 'mutation.partial.jsonl', LOCK = 'mutation.lock';

export const newKey = () => randomBytes(32).toString('hex');
const macOf = (key, body) => createHmac('sha256', key).update(body).digest('hex');
const same = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** -> { start(meta), add(mutant), swept({ test, ids }), close() }; meta: { total, blobs, testBlobs, testKeys, cmd }; swept: these survivors passed this test too. close() removes the file: the final result has it all. */
export function openJournal(run, key) {
  const file = join(run, PARTIAL);
  let segment = null;
  const write = e => {
    const body = JSON.stringify({ segment, ...e });
    // the newline goes first: a line that an earlier stop cut off must not swallow this one
    appendFileSync(file, `\n${JSON.stringify({ mac: macOf(key, body), e: body })}`, { mode: 0o600 });
  };
  return {
    start(meta) {
      mkdirSync(run, { recursive: true, mode: 0o700 });
      segment = randomUUID();
      write({ start: meta });
    },
    add(mutant) { if (segment) write({ mutant }); },
    swept({ test, ids }) { if (segment) write({ swept: { test, ids } }); },
    close() { drop(file); },
  };
}

/** What a gate that is running, or was stopped, has so far: { results: one Result-like { blobs, testBlobs, testKeys, cmd, mutants } per start, done, total, survivors }
 *  (the numbers are those of the last start), or null when there is nothing to read. */
export function readJournal(run, key) {
  let text;
  try { text = readFileSync(join(run, PARTIAL), 'utf8'); } catch { return null; }
  const segments = new Map();
  for (const line of text.split('\n')) {
    let e;
    try {
      const doc = JSON.parse(line);
      if (typeof doc.e !== 'string' || !same(doc.mac, macOf(key, doc.e))) continue;
      e = JSON.parse(doc.e);
    } catch { continue; }
    if (e.start) segments.set(e.segment, { ...e.start, mutants: new Map() });
    else if (e.mutant) segments.get(e.segment)?.mutants.set(e.mutant.id, e.mutant);
    else for (const id of e.swept.ids) {
      const m = segments.get(e.segment)?.mutants.get(id);
      if (m?.result === 'survived') m.tried = [...new Set([...m.tried, e.swept.test])].sort();
    }
  }
  if (!segments.size) return null;
  const all = [...segments.values()].map(s => ({ ...s, mutants: [...s.mutants.values()] })), last = all.at(-1);
  return { results: all.map(({ total, ...r }) => r), done: last.mutants.length, total: last.total, survivors: last.mutants.filter(m => m.result === 'survived') };
}

// ---------------------------------------------------------------- the lock
/** When the process started, in a form that only compares with itself: a pid is used again after a crash. null: no such process, or one that ended
 *  and that its parent did not collect yet (a zombie, seen only in /proc). */
export function bornOf(pid, proc = '/proc') {
  try { const [state, ...more] = readFileSync(`${proc}/${pid}/stat`, 'utf8').split(') ').at(-1).split(' '); return state === 'Z' ? null : more[18]; } catch { /* no /proc: ask ps */ }
  try { return execFileSync('ps', ['-o', 'lstart=', '-p', String(pid)], { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C', TZ: 'UTC' }, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; }
}
const alive = pid => { try { return process.kill(pid, 0); } catch { return false; } }; // for a lock whose process could not read its own start time
const readText = f => { try { return readFileSync(f, 'utf8'); } catch { return null; } };
/** The holder that a lock text names, when it still runs; else null. */
function holder(text) {
  let l;
  try { l = JSON.parse(text); } catch { return null; }
  if (!Number.isInteger(l?.pid) || l.pid < 1 || !(l.born === null ? alive(l.pid) : l.born === bornOf(l.pid))) return null;
  return { pid: l.pid, started: l.started };
}

/** The live process that runs a mutation gate for this run folder: { pid, started }, or null. */
export const lockOf = run => holder(readText(join(run, LOCK)));

/** Takes the lock: { release() }, or { held: { pid, started } } while another live process has it. The lock of a dead process is taken over. */
export function lockRun(run, { link = linkSync } = {}) {
  mkdirSync(run, { recursive: true, mode: 0o700 });
  const file = join(run, LOCK), mine = JSON.stringify({ pid: process.pid, born: bornOf(process.pid), started: new Date().toISOString(), id: randomUUID() });
  const own = `${file}.${randomUUID()}`;
  writeFileSync(own, mine, { mode: 0o600, flag: 'wx' });
  try {
    for (;;) {
      try { link(own, file); return { release() { if (readText(file) === mine) drop(file); } }; } catch (e) { if (e.code !== 'EEXIST') throw e; }
      const text = readText(file);
      if (text === null) continue; // released just now
      const held = holder(text);
      if (held) return { held };
      dropDead(file, text);
    }
  } finally { drop(own); }
}
const CLAIM_OLD_MS = 5000; // a claim is held for the few calls below; an older one belongs to a process that died there
/** Removes the lock of a dead process. Only the one process that holds the claim for exactly this lock text may remove it, and it looks again first,
 *  so two processes that both saw the dead lock never remove the new lock of the other one (ADR 0018). */
function dropDead(file, text) {
  const claim = `${file}.dead-${createHash('sha256').update(text).digest('hex').slice(0, 16)}`;
  try { writeFileSync(claim, '', { mode: 0o600, flag: 'wx' }); } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    try { if (Date.now() - statSync(claim).mtimeMs > CLAIM_OLD_MS) drop(claim); } catch { /* gone */ }
    return;
  }
  try { if (readText(file) === text) drop(file); } finally { drop(claim); }
}
