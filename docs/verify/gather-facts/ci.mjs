// Every CI check run of the commit HEAD, on Ubuntu and on macOS (ADR 0041, verify env [ci]).
//   node docs/verify/gather-facts/ci.mjs
// Exits 1 when a run is not done or not green, or when a system has no run.
import { execFileSync } from 'node:child_process';

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const runs = JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=100`], { encoding: 'utf8' })).check_runs;
for (const r of runs) console.log(`${r.name}: ${r.conclusion ?? r.status}`);
const green = os => { const mine = runs.filter(r => r.name.includes(os)); return mine.length > 0 && mine.every(r => r.conclusion === 'success'); };
const ok = green('ubuntu') && green('macos') && runs.every(r => r.conclusion === 'success');
console.log(`CI of ${sha.slice(0, 7)} on Ubuntu and macOS: ${ok ? 'all green' : 'NOT green'}`);
process.exitCode = ok ? 0 : 1;
