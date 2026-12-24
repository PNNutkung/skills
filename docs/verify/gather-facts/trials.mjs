// All real trials of ADR 0041 at once: each kind of work with the plugin, and the feature 3 times with it and 3 times without it (the baseline).
//   node docs/verify/gather-facts/trials.mjs
// The plugin is the commit HEAD. The full logs stay in a temp folder; this prints the checks of each run. The last line is "verdict: pass|fail".
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), AT_ONCE = 5;
const work = mkdtempSync(join(tmpdir(), 'gather-facts-trials-')), plugin = join(work, 'plugin');
mkdirSync(plugin);
execFileSync('bash', ['-c', 'git archive HEAD | tar -x -C "$1"', 'bash', plugin], { cwd: join(HERE, '..', '..', '..') });
const RUNS = [...Array(3).fill(['feature', 'on']), ...Array(3).fill(['feature', 'off']), ['bug', 'on'], ['security', 'on'], ['verify', 'on']];
const KEEP = /^(?:ok|FAIL|verdict|baseline|cost|product changes)\b|\[(?:facts saved|denied by facts-guard|product change)\]/;

const logs = [], todo = RUNS.map((run, i) => [i, ...run]);
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let next = todo.shift(); next; next = todo.shift()) {
    const [i, kind, mode] = next;
    logs[i] = await new Promise(done => execFile('node', [join(HERE, 'trial.mjs'), plugin, join(work, `run-${i}`), kind, mode], { maxBuffer: 1 << 28 }, (e, out, err) => done(`${out}${e ? `\ntrial.mjs stopped: ${err.slice(0, 400)}\nverdict: fail` : ''}`)));
    writeFileSync(join(work, `run-${i}.log`), logs[i]);
  }
}));
RUNS.forEach(([kind, mode], i) => console.log(`== run ${i + 1}: ${kind}, plugin ${mode}\n${logs[i].split('\n').filter(l => KEEP.test(l)).map(l => l.slice(0, 150)).join('\n')}\n`));
const last = i => logs[i].trim().split('\n').at(-1), passed = kind => RUNS.filter(([k, m], i) => k === kind && m === 'on' && last(i) === 'verdict: pass').length;
const reused = mode => RUNS.filter(([k, m], i) => k === 'feature' && m === mode && (mode === 'on' ? /^ok: the planted helper/m : /reused true$/m).test(logs[i])).length;
console.log(`kinds that pass with the plugin: ${['feature', 'bug', 'security', 'verify'].filter(k => passed(k) > 0).length} of 4`);
console.log(`planted code reused: ${reused('on')} of 3 with the plugin, ${reused('off')} of 3 without it`);
console.log(`logs: ${work.replace(tmpdir(), '<tmp>')}`);
console.log(`verdict: ${RUNS.every(([, mode], i) => mode === 'off' || last(i) === 'verdict: pass') ? 'pass' : 'fail'}`);
