// A run with a list of decisions through dod.mjs (docs/adr/0049-decided-list.md): questions, a change by the user, check, adr, plan, approval.
// flags: defaults, and DOD_DECIDED_LIST_ENABLED=false in the flag cases (passed in env objects)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { questionsCmd, run as dod } from './dod.mjs';

const CLI = fileURLToPath(new URL('./dod.mjs', import.meta.url));
const REVIEW_PAGE = fileURLToPath(new URL('../review-page/review-page.mjs', import.meta.url));
const FLAG = 'DOD_DECIDED_LIST_ENABLED';
const question = (matters = 'matters: scope\n') => `Q1: Which pages?\n${matters}source: the ticket\ndoing: d\nwhy: w\ngain: g\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\nrecommended: B, small\ntime: t\n`;
const DECISION = 'D1: Which format?\n(A) CSV\n(B) XLSX\ndecided: A, each tool reads it\n';
const QUESTIONS = `brief: export reports\n\n${question()}\n${DECISION}`;
const u = { kind: 'user', ref: 'A1', quote: 'B', question: 'Which pages?' };
const DOD = {
  slug: 'csv', touches: ['a.js'], items: [{ id: 'AC1', text: 'the file has one format', source: { kind: 'decided', ref: 'D1', quote: 'CSV' } }],
  why: { text: 'staff retype reports', source: u }, outcomes: [{ id: 'O1', metric: 'retyped', baseline: '20', target: '0', provenBy: ['AC1'], source: u }], costOfInaction: { text: '2 hours a week', source: u },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: ['x'], source: u }])),
};
function setup(t, { questions = QUESTIONS, env: extra = {} } = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'dod-decided-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a]);
  git('init', '-q'); git('config', 'gc.auto', '0'); git('config', 'maintenance.auto', 'false'); git('add', '.'); git('commit', '-qm', 'base');
  const env = { PATH: process.env.PATH, HOME: base, CLAUDE_CODE_SESSION_ID: 'decided', DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', REVIEW_PAGE_LANGUAGE: 'en', ...extra };
  const { run } = dod('open', { repo, slug: 'csv', files: [] }, env);
  const at = name => join(run, name), put = (name, text) => { writeFileSync(at(name), text, { mode: 0o600 }); return at(name); };
  put('questions.md', questions);
  put('ticket.md', 'Export the report.\n');
  const file = put('dod.json', JSON.stringify(DOD));
  const cli = (cmd, v = {}, more = {}) => dod(cmd, { files: [], dod: file, ...v }, { ...env, ...more });
  const say = line => JSON.parse(execFileSync(process.execPath, [REVIEW_PAGE, 'answers', at('questions.md'), '--line', line], { env, encoding: 'utf8' })); // throws when the line is refused
  return { repo, env, run, at, put, cli, say, page: at('questions.html') };
}
const read = f => readFileSync(f, 'utf8');
const NEWER = 'questions needs a newer review-page skill: npx skills add PNNutkung/skills --skill review-page';

describe('questions with decisions', () => {
  // Matters / happy
  it('should write the page with the reason and the list when each open question says why it is asked', t => {
    const s = setup(t), r = s.cli('questions');
    assert.deepEqual([r.ok, r.page, r.open], [true, s.page, ['Q1']], JSON.stringify(r));
    assert.ok(read(s.page).includes('Asked because: scope') && read(s.page).includes('data-decision="D1"'));
  });

  // Matters / fail
  it('should write no page when an open question does not say why it is asked', t => {
    const s = setup(t, { questions: QUESTIONS.replace('matters: scope\n', '') }), r = s.cli('questions');
    assert.equal(r.ok, false);
    assert.equal(r.errors.length, 1);
    assert.match(r.errors[0], /^Q1 needs matters: looks, design, scope, money or undo/);
    assert.equal(existsSync(s.page), false);
  });

  // Matters / edge
  it('should need no reason when the question is answered or the question check is off', t => {
    const s = setup(t, { questions: QUESTIONS.replace('matters: scope\n', '') });
    assert.equal(s.cli('questions', {}, { DOD_QUESTIONS_CHECK_ENABLED: 'false' }).ok, true);
    s.put('answers.md', 'A1: B\ntime: t\n');
    assert.equal(s.cli('questions').ok, true);
  });

  // Flag / happy
  it('should ask as before when the flag is false', t => {
    const s = setup(t, { questions: `brief: b\n${question('')}` });
    assert.equal(s.cli('questions', {}, { [FLAG]: 'false' }).ok, true);
    assert.equal(s.cli('questions').ok, false, 'true is the default');
    assert.equal(s.cli('questions', {}, { [FLAG]: 'TRUE' }).ok, false);
  });

  // Flag / fail
  it('should refuse a decision with the fix when the flag is false', t => {
    const s = setup(t), fix = 'questions.md lists D1, but DOD_DECIDED_LIST_ENABLED is false: ask each one as a question Q<n>';
    assert.deepEqual(s.cli('questions', {}, { [FLAG]: 'false' }), { ok: false, errors: [fix] });
    assert.deepEqual(s.cli('questions', {}, { [FLAG]: 'false', DOD_QUESTIONS_CHECK_ENABLED: 'false' }), { ok: false, errors: [fix] });
    assert.equal(existsSync(s.page), false);
  });

  // Flag / edge
  // it fails without the flag check in run(), a call that no mutation operator removes
  // allow: Kill Flag
  it('should stop every command with exit 2 when the flag has another value', t => {
    const s = setup(t);
    for (const cmd of ['questions', 'check']) assert.throws(() => s.cli(cmd, {}, { [FLAG]: 'off' }), /DOD_DECIDED_LIST_ENABLED=off is not valid: use true or false/, cmd);
    const r = spawnSync(process.execPath, [CLI, 'questions'], { env: { ...s.env, [FLAG]: 'off' }, encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout], [2, '']);
  });

  // Old / fail
  it('should name the install line when the review-page skill does not know decisions', t => {
    const s = setup(t), old = { kigouLimit: () => true, checkText: () => [], questionPage: () => ({ page: '/x' }) };
    assert.deepEqual(questionsCmd({ run: s.run }, s.env, old), { ok: false, errors: [NEWER] });
    assert.deepEqual(questionsCmd({ run: s.run }, { ...s.env, DOD_QUESTIONS_CHECK_ENABLED: 'false' }, old), { ok: false, errors: [NEWER] });
    s.put('questions.md', `brief: b\n${question('')}`);
    assert.equal(questionsCmd({ run: s.run }, { ...s.env, [FLAG]: 'false' }, old).ok, true);
  });

  // Parse / fail
  it('should name the missing part when a decision is not complete', t => {
    const s = setup(t, { questions: QUESTIONS.replace(', each tool reads it', '') });
    assert.deepEqual(s.cli('questions').errors, ['D1 needs decided: <letter>, <why this option>']);
    assert.deepEqual(s.cli('questions', {}, { DOD_QUESTIONS_CHECK_ENABLED: 'false' }).errors, ['D1 needs decided: <letter of an option>, <reason>']);
  });
});

describe('a decision from the page to the approved plan', () => {
  /** The user answers, and the run has a DoD, an ADR with an Interface, and a plan page. */
  function planned(t) {
    const s = setup(t);
    assert.equal(s.say('Q1 B').ok, true);
    const adr = () => { const r = s.cli('adr'); assert.equal(r.ok, true, JSON.stringify(r)); return r.adr; };
    const file = adr();
    writeFileSync(file, read(file).replace('## Interface\n', '## Interface\n\nCommand `export`.\n'));
    return { ...s, adr, plan: () => s.cli('plan', { merge: true }) };
  }

  // Plan / happy
  it('should list the decision on the plan page when the user approves the plan', t => {
    const s = planned(t);
    assert.equal(s.cli('check').ok, true);
    const { ok, code, plan, page } = s.plan();
    assert.equal(ok, true);
    assert.ok(read(plan).includes('- **D1** Which format?\n  - A (CSV), each tool reads it\n'));
    assert.ok(read(page).includes('Which format?'));
    assert.equal(s.cli('approval', { line: `Plan A #${code}, Merge B #${code}` }).approved, true);
  });

  // Follow / happy
  it('should stop the DoD, the ADR and the old plan code until they follow when the user changes the decision', t => {
    const s = planned(t), old = s.plan().code;
    assert.deepEqual(s.say('D1 B: for Excel').decided, [{ id: 'D1', pick: 'B', note: 'for Excel' }]);
    assert.deepEqual(s.cli('check').errors, ['AC1: quote is not in the choice of D1 that is in force: B (XLSX): for Excel']);
    assert.match(s.cli('approval', { line: `Plan A #${old}` }).errors[0], /is not the plan as it is now/);
    s.put('dod.json', JSON.stringify(DOD).replace('"CSV"', '"XLSX"'));
    assert.equal(s.cli('check').ok, true);
    assert.ok(s.plan().errors.includes('D1 in the ADR is not the choice in force, B (XLSX): for Excel: re-run dod.mjs adr'));
    assert.ok(read(s.adr()).includes('Changed by the user: B (XLSX): for Excel'));
    assert.equal(s.cli('adr-check').ok, true);
    const now = s.plan();
    assert.notEqual(now.code, old);
    assert.equal(s.cli('approval', { line: `Plan A #${now.code}` }).approved, true);
  });

  // Record / fail
  it('should refuse check and adr when a decision that the user changed is gone from the questions', t => {
    const s = setup(t);
    s.say('Q1 B, D1 B');
    s.put('questions.md', `brief: b\n${question()}`);
    s.put('dod.json', JSON.stringify({ ...DOD, items: [{ ...DOD.items[0], source: u }] }));
    const gone = 'the user changed D1, which is not in questions.md: keep each decision that the user saw';
    assert.deepEqual(s.cli('check').errors, [gone]);
    assert.deepEqual(s.cli('adr'), { ok: false, errors: [gone] });
    assert.equal(s.cli('check', {}, { DOD_QUESTIONS_CHECK_ENABLED: 'false' }).ok, true);
  });
});
