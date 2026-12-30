// The meter of verify (ADR 0052): a command with its wall time, CPU time and peak memory, with no tool from outside.
// CPU: a shell around the command writes `times` when it ends (user + system time of the command and the children it waited for).
// Memory: the resident memory of the whole process group, read with ps each 50 ms and more often at the start, so a shorter peak can be missed.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCommand } from './runner.mjs';

const EVERY_MS = 50, FIRST_MS = 5;
const KB_PER_MB = 1024;
export const shq = s => `'${String(s).replaceAll("'", "'\\''")}'`;

/** The children line of bash `times` (`0m0.123s 0m0.045s`) in ms; undefined when it is not there. */
export function cpuOf(text) {
  const m = /(\d+)m([\d.]+)s\s+(\d+)m([\d.]+)s/.exec(String(text).split('\n')[1] ?? '');
  return m ? Math.round((Number(m[1]) + Number(m[3])) * 60000 + (Number(m[2]) + Number(m[4])) * 1000) : undefined;
}

/** The memory of the process groups in `ps -A -o pgid=,rss=` text, in MB. */
export function groupMb(text, groups) {
  let kb = 0;
  for (const line of String(text).split('\n')) { const [g, rss] = line.trim().split(/\s+/).map(Number); if (groups.has(g)) kb += rss; }
  return kb / KB_PER_MB;
}

/** Reads the memory of a set of process groups until stop(): { groups, stop() -> Promise<peak MB> }. */
export function memoryWatch() {
  const groups = new Set();
  let peak = 0, on = true, wake;
  const read = () => new Promise(done => { execFile('ps', ['-A', '-o', 'pgid=,rss='], (err, out) => { if (!err) peak = Math.max(peak, groupMb(out, groups)); done(); }); });
  const ended = (async () => {
    for (let wait = FIRST_MS; on; wait = Math.min(wait * 2, EVERY_MS)) { // a short command ends before the first 50 ms
      await read();
      if (on) await new Promise(done => { wake = done; setTimeout(done, wait); });
    }
    return peak;
  })();
  return { groups, stop: () => { on = false; wake?.(); return ended; } };
}

/** runCommand plus { cpuMs, peakMb }. */
export async function meter(cmd, opts) {
  const dir = mkdtempSync(join(tmpdir(), 'verify-meter-')), file = join(dir, 'times'), watch = memoryWatch();
  try {
    const r = await runCommand(`bash -c ${shq(cmd)}\nc=$?\ntimes > ${shq(file)}\nexit $c`, { ...opts, onStart: pid => watch.groups.add(pid) });
    const peakMb = await watch.stop();
    let text = '';
    try { text = readFileSync(file, 'utf8'); } catch { /* a timeout ended the shell before it wrote the times */ }
    return { ...r, cpuMs: cpuOf(text), peakMb };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
