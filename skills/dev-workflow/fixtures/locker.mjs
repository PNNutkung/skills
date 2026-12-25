// A process that takes run-folder locks for the journal tests (ADR 0042). Not a test file itself.
//   node locker.mjs die RUN     takes the lock of RUN, prints one line and dies by SIGKILL, so the lock stays behind
//   node locker.mjs             for each stdin line `<epoch ms> <run>`: waits for that moment, tries the lock, prints { run, won, held }. Keeps each lock until stdin ends
import { createInterface } from 'node:readline';
import { writeSync } from 'node:fs';
import { lockRun } from '../journal.mjs';

const say = o => writeSync(1, `${JSON.stringify(o)}\n`);
const attempt = run => { const r = lockRun(run); return { run, pid: process.pid, won: typeof r.release === 'function', held: r.held?.pid ?? null }; };
if (process.argv[2] === 'die') {
  say(attempt(process.argv[3]));
  process.kill(process.pid, 'SIGKILL');
} else {
  say({ ready: process.pid });
  for await (const line of createInterface({ input: process.stdin })) {
    const [, at, run] = /^(\d+) (.*)$/.exec(line);
    while (Date.now() < Number(at)); // all processes start in the same moment
    say(attempt(run));
  }
}
