// E2E: a sample project from `workflow.mjs open` to a `merge-check` that passes (ADR 0044, TwoPages). Every command is the real one, in its own process:
// facts.mjs, dod.mjs, review-page.mjs, workflow.mjs and verify.mjs. The user is played from the pages alone: a line is made only from a page that asks.
// asked: each page that a command printed with an open question on it. Before the step tdd it must be 2 pages, and none after it.
// The mutation gate runs for real, on one source line with one test file. By hand: the review record and the retro line (a subagent and the user's transcripts
// make them in real work). gh is a script on PATH that reads a file, so there is no network.
// flags: defaults (the rounds and the early merge). Off, because they are slow and not the subject: the test-quality check, the wiki check, the pre-commit hook.
// Run: node --test skills/dev-workflow/twopages.e2e.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRANCH, LOG_FILE, PR, PR_BODY, T, checkRun, cleanRound, gitEnv, historyRepo, retroLogText, workflowRun } from './fixtures/merge.mjs';

const SKILLS = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = { workflow: 'dev-workflow/workflow.mjs', dod: 'definition-of-done/dod.mjs', review: 'review-page/review-page.mjs', verify: 'verify/verify.mjs', facts: 'gather-facts/facts.mjs' };
const OFF = { WORKFLOW_TEST_QUALITY_CHECK_ENABLED: 'false', WORKFLOW_WIKI_CHECK_ENABLED: 'false', DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false' };
/** the variables of the blank run of the test-quality check (ADR 0028), so the started commands load stubs as an import would */
const STUB = Object.fromEntries(['NODE_OPTIONS', 'TQ_STUB_ROOT', 'TQ_STUB_FILES'].filter(k => process.env.TQ_STUB_ROOT && k in process.env).map(k => [k, process.env[k]]));

const question = (id, title, options, recommended) => `${id}: ${title}\nmatters: design\nsource: the ticket\n${options.map(([l, text]) => `(${l}) ${text}\n  + small\n  - no more than that\n`).join('')}doing: write it\nwhy: the code depends on it\ngain: a clear limit\nrecommended: ${recommended}, it is small\ntime: t\n\n`;
const BOARD = { slug: 'big', question: 'Q2', concept: 'One function says if a number is big', diagram: 'flowchart LR\n  number --> isBig --> answer', recommended: 'A',
  variants: [{ id: 'A', title: 'one compare', pros: ['small'], cons: ['no more than that'] }, { id: 'B', title: 'a table', pros: ['small'], cons: ['no more than that'] }] };
const QUESTIONS = `brief: say if a number is big\n\n${question('Q1', 'From which number on?', [['A', 'ten'], ['B', 'a hundred']], 'A')}${question('Q2', 'Which design?', [['A', 'one compare'], ['B', 'a table']], 'A')}`;
const TICKET = 'Users cannot see which numbers are big.\n';
const u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1 From which number on? (A) ten (B) a hundred' };
const DOD = {
  slug: 'big', ticket: { system: 'github', ref: 'o/r#1' }, touches: ['src/calc.mjs'],
  items: [{ id: 'Big', text: 'ten and more is big', source: u }, { id: 'Small', text: 'nine and less is not', source: u }],
  why: { text: 'users cannot see which numbers are big', source: u },
  outcomes: [{ id: 'O1', metric: 'numbers with an answer', baseline: '0', target: 'all', provenBy: ['Big'], source: u }],
  costOfInaction: { text: 'users guess', source: u },
  required: Object.fromEntries(Object.entries({ featureFlag: 'none', backwardCompat: 'nothing uses it yet', nonGoals: ['text'], verifyEnv: '[cloud] this container', testTiers: ['unit'] }).map(([k, value]) => [k, { value, source: u }])),
  unconfirmed: [],
};
const TEST = `import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBig } from './../src/calc.mjs';
// Big / happy
test('should be big when the number is ten', () => assert.equal(isBig(10), true));
// Small / happy
test('should not be big when the number is nine', () => assert.equal(isBig(9), false));
`;
/** The gh on PATH: it prints the answer of server.json for the path, and fails for each other call. */
const GH = `#!/usr/bin/env node
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const answer = JSON.parse(readFileSync(join(__dirname, 'server.json'), 'utf8'))[process.argv[3]];
if (process.argv[2] !== 'api' || answer === undefined) { process.stderr.write('HTTP 404\\n'); process.exit(1); }
process.stdout.write(JSON.stringify(answer));
`;
const read = f => readFileSync(f, 'utf8');
const readOr = f => (existsSync(f) ? read(f) : '');
/** the open questions of a page, in its order: [{ id, code }]; an answered one is folded and has no data-item */
const openItems = page => [...read(page).matchAll(/data-item="([^"]+)"(?: data-code="([^"]+)")?/g)].map(([, id, code]) => ({ id, code }));

function project() {
  const fx = historyRepo({ 'README.md': 'sample\n', 'src/calc.mjs': 'export const isBig = () => false;\n' });
  const { dir, repo } = fx, bin = join(dir, 'bin'), git = (...a) => fx.git(T.docs, ...a);
  mkdirSync(bin);
  writeFileSync(join(bin, 'server.json'), '{}');
  writeFileSync(join(bin, 'gh'), GH); chmodSync(join(bin, 'gh'), 0o755);
  git('init', '-q', '--bare', '--template=', '-b', 'main', join(dir, 'origin.git'));
  git('remote', 'add', 'origin', join(dir, 'origin.git'));
  git('push', '-q', 'origin', 'main');
  git('remote', 'set-head', 'origin', 'main');
  const env = { ...gitEnv(dir, T.docs), ...STUB, ...OFF, PATH: `${bin}${delimiter}${process.env.PATH}`, XDG_CACHE_HOME: join(dir, 'cache'), DOD_MARKER_DIR: join(dir, 'dodm'), DOD_RUN_BASE: join(dir, 'dodr'), DOD_CONFIG_DIR: join(dir, 'dodc'),
    VERIFY_CACHE_DIR: join(dir, 'verify'), CLAUDE_CODE_SESSION_ID: 'sess-two-pages', REVIEW_PAGE_LANGUAGE: 'en' };
  const p = { ...fx, bin, asked: [] };
  /** one command -> { code, out }; a printed page with an open question is a page the user has to answer */
  p.cli = (tool, ...args) => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(SKILLS, CLI[tool]), ...args], { cwd: repo, env });
    let stdout = '', stderr = '';
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    child.on('error', reject);
    child.on('close', code => {
      let out;
      try { out = JSON.parse(stdout.trim().split('\n').pop()); } catch { out = { raw: stdout + stderr }; }
      if (out.page && openItems(out.page).length) p.asked.push(basename(out.page));
      resolve({ code, out });
    });
  });
  p.ok = async (...a) => { const r = await p.cli(...a); assert.equal(r.code, 0, `${a.join(' ')}: ${JSON.stringify(r.out)}`); return r.out; };
  p.next = async (step, ...args) => assert.equal((await p.ok('workflow', 'next', ...args)).step, step);
  p.saveFacts = async (part, facts) => { const f = join(dir, `${part}.json`); writeFileSync(f, JSON.stringify(facts)); await p.ok('facts', 'save', '--part', part, '--body', f, '--rev', '0'); };
  return p;
}

/** Page 1: the questions with the design choice as the last one; one line answers all of it. The run is at the step lock after it. */
async function firstPage(p) {
  p.run = (await p.ok('workflow', 'open', '--slug', 'big')).run;
  const ref = { at: 'src/calc.mjs:1', quote: 'export const isBig', why: 'the function' };
  await p.saveFacts('common', { kind: 'feature', goal: 'big numbers', code: [ref], reuse: [ref], decisions: { none: true, searched: ['adr', 'decision'] }, unknowns: [] });
  await p.next('dod');

  p.dodRun = (await p.ok('dod', 'open', '--repo', p.repo, '--slug', 'big')).run;
  p.questions = join(p.dodRun, 'questions.md'); p.dod = join(p.dodRun, 'dod.json'); p.board = join(p.run, 'board.json');
  writeFileSync(join(p.dodRun, 'ticket.md'), TICKET);
  writeFileSync(p.questions, QUESTIONS);
  writeFileSync(p.board, JSON.stringify(BOARD));
  const { page } = await p.ok('dod', 'questions', '--board', p.board);
  assert.deepEqual(openItems(page).map(i => i.id), ['Q1', 'Q2'], 'the design choice is the last question of the page');
  assert.ok(read(page).includes('<pre class="mermaid">flowchart LR\n  number --&gt; isBig --&gt; answer</pre>'), 'the page shows the diagram');
  await p.ok('review', 'answers', p.questions, '--line', 'Q1 A, Q2 A');
}
/** The DoD and the design choice need no page of their own. */
async function toLock(p) {
  writeFileSync(p.dod, JSON.stringify(DOD));
  await p.ok('dod', 'check', '--dod', p.dod);
  await p.next('board', '--dod', p.dod);
  await p.next('lock');
}
/** Page 2: the DoD, the Interface, the ticket and the merge choice. -> the code of the plan */
async function secondPage(p) {
  p.adr = (await p.ok('dod', 'adr', '--dod', p.dod)).adr;
  writeFileSync(p.adr, read(p.adr).replace('## Interface\n', () => '## Interface\n\n`isBig(n)` gives true from ten on.\n'));
  await p.ok('dod', 'render', '--dod', p.dod);
  const { page } = await p.ok('dod', 'plan', '--dod', p.dod, '--merge');
  const items = openItems(page);
  assert.deepEqual(items.map(i => i.id), ['Plan', 'Merge']);
  assert.equal(items[0].code, items[1].code);
  return items[0].code;
}
/** The server after a push: the pull request and a green CI of HEAD. */
function pushed(p) {
  const sha = p.head(), at = `repos/o/r/commits/${sha}`, page = 'per_page=100&page=1';
  writeFileSync(join(p.bin, 'server.json'), JSON.stringify({
    'repos/o/r/pulls/11': { number: 11, state: 'open', head: { sha }, base: { ref: 'main' } },
    'repos/o/r/git/ref/heads/main': { object: { sha: p.git(T.docs, 'rev-parse', 'origin/main') } },
    [`${at}/check-runs?${page}`]: { total_count: 1, check_runs: [checkRun('test')] },
    [`${at}/status?${page}`]: { total_count: 0, statuses: [] },
    [`repos/o/r/actions/runs?head_sha=${sha}&${page}`]: { total_count: 1, workflow_runs: [workflowRun()] },
  }));
}

describe('two pages before the code', { concurrency: true }, () => {
  // TwoPages / happy
  // allow: Blank TwoPages
  test('should need 2 pages before the code and no answer after it when every gate passes', async () => {
    const p = project();
    try {
      await firstPage(p);
      await toLock(p);
      const code = await secondPage(p);
      await p.ok('dod', 'approval', '--line', `Plan A #${code}, Merge A #${code}`);
      await p.next('tdd');
      assert.deepEqual(p.asked, ['questions.html', 'plan.html'], 'the pages that needed an answer before the code');
      const answers = () => [join(p.run, 'answers.md'), join(p.dodRun, 'answers.md'), join(p.dodRun, 'approvals.md')].map(readOr);
      const saved = answers();

      p.commit({ 'src/calc.mjs': 'export const isBig = n => n >= 10;\n', 'test/calc.test.mjs': TEST }, T.docs); // with the ADR and its index
      const body = join(p.dir, 'pr.md');
      writeFileSync(body, PR_BODY);
      await p.next('review', '--pr', PR, '--pr-body', body, '--test-cmd', 'node {file}');
      writeFileSync(join(p.run, 'review.json'), JSON.stringify({ reviews: [cleanRound(p.head())] }));
      await p.next('verify');

      const big = n => `node -e "import('./src/calc.mjs').then(m => console.log('big', m.isBig(${n})))"`, alone = 'one person reads one answer';
      const tries = [['T1', 'wrong', 'NaN'], ['T2', 'twice', 10], ['T3', 'other', -1]].map(([id, kind, n]) => ({ id, kind, run: big(n), want: 'a true or false answer' }));
      await p.saveFacts('verify', { envs: [{ name: 'cloud', probe: 'node --version' }], flags: [], commands: [big(10)] });
      const { run } = await p.ok('verify', 'open', '--slug', 'big');
      writeFileSync(join(run, 'plan.json'), JSON.stringify({ items: [['Big', 10, true], ['Small', 9, false]].map(([id, n, want]) => ({ id, env: 'cloud', run: big(n), expect: `big ${want}`, alone })), tries }));
      assert.equal((await p.cli('verify', 'run')).code, 1, 'the tries wait for a verdict');
      for (const t of tries) await p.ok('verify', 'find', '--id', t.id, '--none');
      await p.ok('verify', 'close');
      await p.next('retro');
      p.commit({ [LOG_FILE]: retroLogText('open 2') }, T.docs); // the proposals wait: they are sent after the merge
      await p.next('done');

      pushed(p);
      assert.deepEqual(await p.ok('workflow', 'merge-check'), { ok: true, commit: p.head(), choice: 'A', reasons: [] });
      assert.equal(JSON.parse(read(join(p.run, 'merge.json'))).commit, p.head());
      assert.equal(p.asked.length, 2, `no page needed an answer after the plan: ${p.asked}`);
      assert.deepEqual(answers(), saved, 'no answer was saved between the plan and the merge');
      assert.equal(p.git(T.docs, 'branch', '--show-current'), BRANCH);
    } finally { p.done(); }
  });

  // TwoPages / fail
  // allow: Blank TwoPages
  test('should stay at lock when the user asks for a change on the second page', async () => {
    const p = project();
    try {
      await firstPage(p);
      await toLock(p);
      const code = await secondPage(p);
      await p.ok('dod', 'approval', '--line', `Plan B #${code}: name it isLarge, Merge C #${code}`);
      const r = await p.cli('workflow', 'next');
      assert.equal(r.code, 1, JSON.stringify(r.out));
      assert.equal((await p.ok('workflow', 'status')).step, 'lock');
      assert.deepEqual(p.asked, ['questions.html', 'plan.html']);
    } finally { p.done(); }
  });

  // TwoPages / edge
  // allow: Blank TwoPages
  test('should need one page more when an answer opened a new question', async () => {
    const p = project();
    try {
      await firstPage(p);
      writeFileSync(p.questions, `${QUESTIONS}${question('Q3', 'What about ten itself?', [['A', 'big'], ['B', 'not big']], 'A')}`);
      const { page } = await p.ok('dod', 'questions');
      assert.deepEqual(openItems(page).map(i => i.id), ['Q3'], 'only the new question is open');
      await p.ok('review', 'answers', p.questions, '--line', 'Q3 A');
      await toLock(p);
      const code = await secondPage(p);
      await p.ok('dod', 'approval', '--line', `Plan A #${code}, Merge A #${code}`);
      await p.next('tdd');
      assert.deepEqual(p.asked, ['questions.html', 'questions.html', 'plan.html']);
    } finally { p.done(); }
  });
});
