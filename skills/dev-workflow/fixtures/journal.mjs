// Shared helpers of the journal tests (ADR 0042). Not a test file itself.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

export const PARTIAL = 'mutation.partial.jsonl', LOCK = 'mutation.lock';
const LOCKER = join(dirname(fileURLToPath(import.meta.url)), 'locker.mjs');
export const META = { total: 4, blobs: { 'src/a.mjs': 'b1' }, testBlobs: { 'test/a.test.mjs': 'b2' }, testKeys: { 'test/a.test.mjs': 'k1' } };
export const killed = n => ({ id: `X-0000000${n}`, file: 'src/a.mjs', line: n, op: 'ge-gt', before: 'a >= 1', after: 'a > 1', result: 'killed', by: 'test/a.test.mjs', exit: 1 });
export const survived = n => ({ id: `X-0000000${n}`, file: 'src/a.mjs', line: n, op: 'add-sub', before: 'a + "é"', after: 'a - "é"', result: 'survived', tried: ['test/a.test.mjs'] });

/** an empty run folder in a temp folder (real path), removed after the test */
export function runFolder(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'dw-journal-'))), run = join(dir, 'run');
  mkdirSync(run);
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return run;
}
/** the pid of a process that took the lock of `run` and died without giving it back */
export function deadLock(run) {
  const r = spawnSync(process.execPath, [LOCKER, 'die', run], { encoding: 'utf8' });
  const got = JSON.parse(r.stdout);
  if (!got.won || r.signal !== 'SIGKILL') throw new Error(`the lock was not taken: ${r.stdout}${r.stderr}`);
  return got.pid;
}
export const lockText = run => readFileSync(join(run, LOCK), 'utf8');

/** n processes that try locks in the same moment. race(run) -> [{ pid, won, held }]; they keep what they won until done() */
export async function lockers(n) {
  const all = await Promise.all(Array.from({ length: n }, async () => {
    const p = spawn(process.execPath, [LOCKER], { stdio: ['pipe', 'pipe', 'inherit'] });
    const lines = createInterface({ input: p.stdout })[Symbol.asyncIterator]();
    const read = async () => JSON.parse((await lines.next()).value);
    await read(); // ready
    return { p, read, ended: new Promise(r => { p.on('close', r); }) };
  }));
  return {
    race: run => { const at = Date.now() + 15; return Promise.all(all.map(({ p, read }) => { p.stdin.write(`${at} ${run}\n`); return read(); })); },
    done: () => Promise.all(all.map(({ p, ended }) => { p.stdin.end(); return ended; })),
  };
}
/** [start, end) of each line with text in a journal, wherever its newlines are */
export function lineSpans(buf) {
  const out = [];
  for (let from = 0; from <= buf.length;) {
    const nl = buf.indexOf(10, from), to = nl < 0 ? buf.length : nl;
    if (to > from) out.push([from, to]);
    from = to + 1;
  }
  return out;
}
