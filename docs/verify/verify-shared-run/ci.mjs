// The CI jobs of HEAD: pass only when all 10 jobs of the test workflow completed with success (DoD item Ci of ADR 0043).
import { execFileSync } from 'node:child_process';

const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const runs = JSON.parse(execFileSync('gh', ['api', `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=100`], { encoding: 'utf8' })).check_runs.filter(r => r.name.startsWith('node '));
console.log(`commit ${sha}`);
for (const r of runs) console.log(`${r.name}: ${r.status}, ${r.conclusion ?? 'no result yet'}`);
const green = runs.filter(r => r.status === 'completed' && r.conclusion === 'success').length;
console.log(`green jobs: ${green} of ${runs.length}`);
console.log(`verdict: ${runs.length === 10 && green === 10 ? 'pass' : 'fail'}`);
process.exitCode = runs.length === 10 && green === 10 ? 0 : 1;
