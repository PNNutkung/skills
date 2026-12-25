// The CI of HEAD (DoD item Ci of ADR 0043): pass only when the 10 jobs of the test workflow and every other check run are green, and no commit status is red or waits.
// One status may wait: `exam-gate` says "not examined" on each normal pull request that changes a skill (docs/wiki/ci.md, ADR 0036 A6).
import { execFileSync } from 'node:child_process';

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const get = path => JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/commits/${sha}/${path}?per_page=100`], { encoding: 'utf8' }));
const runs = get('check-runs').check_runs, statuses = get('status').statuses;
const normal = s => s.context === 'exam-gate' && s.state === 'pending' && s.description === 'not examined';
const bad = [...runs.filter(r => r.conclusion !== 'success').map(r => r.name), ...statuses.filter(s => s.state !== 'success' && !normal(s)).map(s => s.context)];
console.log(`commit ${sha}`);
for (const r of runs) console.log(`${r.name}: ${r.status}, ${r.conclusion ?? 'no result yet'}`);
for (const s of statuses) console.log(`status ${s.context}: ${s.state}, ${s.description}`);
const jobs = runs.filter(r => r.name.startsWith('node ') && r.conclusion === 'success').length, lock = statuses.some(s => s.context === 'exam-lock');
console.log(`green test jobs: ${jobs} of 10; not green: ${bad.join(', ') || 'none'}${lock ? '' : '; exam-lock has not answered'}`);
const ok = jobs === 10 && bad.length === 0 && lock;
console.log(`verdict: ${ok ? 'pass' : 'fail'}`);
process.exitCode = ok ? 0 : 1;
