// E2E (ADR 0023, issue #75): dod.mjs adr run twice over one ADR, through the real CLI and a real git repo. The second run, after a DoD change,
// keeps the filled ## Interface and an extra ## section, reports them in "kept", and adr-check still passes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'dod.mjs');
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'dod-adr-keep-')));
const repo = join(tmp, 'repo');
execFileSync('git', ['init', '-q', repo]);
const env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en', DOD_MARKER_DIR: join(tmp, 'm'), DOD_RUN_BASE: join(tmp, 'r'), DOD_CONFIG_DIR: join(tmp, 'c'), DOD_GUARD: '', DOD_GUARD_ENABLED: 'true', DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', CLAUDE_CODE_SESSION_ID: 'adr-keep-e2e' };
function cli(...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
}
const QUESTIONS = `Q1: Which pages get the button?
(A) both
  + one consistent feature
  - two pages to test
(B) sales only
  + smaller change
  - stock users ask again
recommended: A
time: t
`;
const u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1' };
const dod = text => ({
  slug: 'report-export', title: 'Report export', touches: ['src/**'],
  items: [{ id: 'AC1', text, source: u }],
  required: { featureFlag: { value: 'none', source: u }, backwardCompat: { value: 'no API change', source: u }, nonGoals: { value: ['xlsx'], source: u }, verifyEnv: { value: '[cloud]', source: u }, testTiers: { value: ['e2e'], source: u } },
  why: { text: 'users cannot download the report', source: { kind: 'ticket', ref: '#42', quote: 'title: Export reports' } },
  outcomes: [{ id: 'O1', metric: 'reports that download', baseline: '0', target: 'sales', provenBy: ['AC1'], source: u }],
  costOfInaction: { text: 'reports are copied by hand', source: u },
  unconfirmed: [],
});
const ADR = join(repo, 'docs/adr/0001-report-export.md');
let run = null; // the DoD run the first test opens; the second reuses it
const INTERFACE = '\n```mermaid\nflowchart LR\n  ui --> api\n```\n\n```markdown\n## not a heading\n```\n\n- `GET /reports.csv` -> 200 text/csv\n';

test('should keep the filled Interface and an extra section and report them in kept when dod.mjs adr rewrites the ADR after a DoD change', () => {
  run = cli('open', '--repo', repo, '--slug', 'report-export').json.run;
  writeFileSync(join(run, 'ticket.md'), 'title: Export reports\n');
  writeFileSync(join(run, 'questions.md'), QUESTIONS);
  writeFileSync(join(run, 'answers.md'), 'A1: A\ntime: t\n');
  const dodFile = join(run, 'dod.json');
  writeFileSync(dodFile, JSON.stringify(dod('the export button is on sales and stock')));
  const before = new Date().toISOString().slice(0, 10);
  const first = cli('adr', '--dod', dodFile);
  assert.equal(first.code, 0, first.out);
  assert.deepEqual([first.json.rewritten, first.json.kept], [false, []]);
  const day = readFileSync(ADR, 'utf8').match(/^Date: (.*)$/m)[1];
  assert.ok([before, new Date().toISOString().slice(0, 10)].includes(day), `the date is the day, not more: ${day}`); // either side of UTC midnight

  // the design step fills Interface and adds a Notes section; then the DoD changes
  const designed = readFileSync(ADR, 'utf8').replace('## Interface\n\n', `## Interface\n${INTERFACE}\n## Notes\n\nrollout after the sales demo\n\n`);
  writeFileSync(ADR, designed);
  writeFileSync(dodFile, JSON.stringify(dod('the export button is on sales, stock and returns')));
  const second = cli('adr', '--dod', dodFile);
  assert.equal(second.code, 0, second.out);
  assert.deepEqual([second.json.rewritten, second.json.kept], [true, ['Interface', 'Notes']]);
  const after = readFileSync(ADR, 'utf8');
  assert.ok(after.includes(`## Interface\n${INTERFACE}\n## Notes\n\nrollout after the sales demo\n\n## Consequences`), after);
  assert.match(after, /AC1 \(.*\): the export button is on sales, stock and returns/);
  const checked = cli('adr-check', '--dod', dodFile);
  assert.equal(checked.code, 0, checked.out);
});

test('should exit 1 with ok false and leave the ADR as it was when a rewrite cannot render', () => {
  const before = readFileSync(ADR, 'utf8');
  writeFileSync(join(run, 'questions.md'), QUESTIONS.replace('  - two pages to test\n', ''));
  const r = cli('adr', '--dod', join(run, 'dod.json'));
  assert.equal(r.code, 1, r.out);
  assert.equal(r.json?.ok, false, r.out);
  assert.match(r.out, /Q1 \(A\) needs at least one pro and one con/);
  assert.equal(readFileSync(ADR, 'utf8'), before);
});
