// What the real runs did, read from records/ (one file for each run of `claude -p` with the plugin; compare.mjs reads the same files):
//   node docs/verify/skill-cost/runs.mjs starts | agents | copies | table
// The records hold numbers and agent names only, no text of a session.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), 'records');
const runs = readdirSync(DIR).sort().map(f => JSON.parse(readFileSync(join(DIR, f), 'utf8')));
const pair = p => (p ? p.join('/') : '-');
const VIEWS = {
  starts: () => runs.filter(r => r.workflowStarts.length).flatMap(r => [`${r.run}:`, ...r.workflowStarts.map(w => `  Workflow by ${w.by}${w.name ? ` ${w.name}` : ''}, ${w.typedCharacters} characters of script typed, ${w.refused ? 'refused' : 'started'}`)]),
  agents: () => runs.filter(r => r.agents.length && r.side !== 'old').flatMap(r => [`${r.run}:`, ...r.agents.map(a => `  ${a}`)]),
  copies: () => runs.filter(r => r.skill === 'definition-of-done').map(r => `${r.run}: page copies written by ${Object.entries(r.pageCopiesWrittenBy).map(([who, n]) => `${who} x${n}`).join(', ')}`),
  table: () => ['run           usd   minutes  DoD    mutants  final  findings  by hand',
    ...runs.flatMap(r => [`${r.run.padEnd(13)} ${r.usd.toFixed(2)}  ${r.minutes.toFixed(2).padStart(5)}    ${pair(r.dod).padEnd(6)} ${pair(r.mutants).padEnd(8)} ${String(r.final ?? '-').padEnd(6)} ${String(r.findings ?? '-').padEnd(9)} ${r.byHand}`, ...(r.note ? [`              (${r.note})`] : [])])],
};
const view = VIEWS[process.argv[2]];
if (!view) { console.error(`usage: runs.mjs ${Object.keys(VIEWS).join(' | ')}`); process.exit(2); }
console.log(view().join('\n'));
