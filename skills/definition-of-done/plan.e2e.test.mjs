// One question page with the board question, one plan page, and the approval line of the plan (ADR 0044), through dod.mjs run() in-process on a
// throwaway git repo for each test. The real CLI runs where the exit code is the contract.
// flags: defaults (only the page language and the pre-commit hook are set)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeOf, interfaceOf } from './approval.mjs';
import { run as dod } from './dod.mjs';
import { ticketApproved } from './session.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'dod.mjs');
const HEX = /^[0-9a-f]{12}$/, ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
const read = f => readFileSync(f, 'utf8');
const json = f => JSON.parse(read(f));

const Q1 = 'Q1 Which pages? (B) sales';
const u = question => ({ kind: 'user', ref: 'A1', quote: 'B', question });
const DOD = {
  slug: 'csv', ticket: { system: 'github', ref: 'acme/web#1' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'the sales page has an export button', source: u(Q1) }],
  why: { text: 'sales staff retype reports', source: u(Q1) },
  outcomes: [{ id: 'O1', metric: 'reports retyped', baseline: '20', target: '0', provenBy: ['AC1'], source: u(Q1) }],
  costOfInaction: { text: 'two hours a week', source: u(Q1) },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k === 'nonGoals' || k === 'testTiers' ? ['x'] : 'x', source: u(Q1) }])),
  unconfirmed: [],
};
const QUESTIONS = 'brief: export reports\n\nQ1: Which pages?\nmatters: scope\nsource: the ticket\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\ndoing: d\nwhy: w\ngain: g\nrecommended: B, r\ntime: t\n';
const BOARD_QUESTION = '\nQ2: Which design?\nmatters: design\nsource: the board\n(A) stream it\n  + small\n  - new endpoint\n(B) in the browser\n  + no backend\n  - slow\ndoing: d\nwhy: w\ngain: g\nrecommended: A, r\ntime: t\n';
const BOARD = {
  slug: 'csv', question: 'Q2', concept: 'Export a report as **CSV** from sales', diagram: 'flowchart LR\n  button --> stream',
  variants: [{ id: 'A', title: 'stream it', pros: ['small'], cons: ['new endpoint'] }, { id: 'B', title: 'in the browser', pros: ['no backend'], cons: ['slow'] }],
  recommended: 'A',
};
const TICKET = 'Export the sales report.\nStaff open it in Excel.\n';
const IFACE = 'Command `export`.\n\n```mermaid\nflowchart LR\n  a --> b\n```';

function setup(t, extra = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'dod-plan-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...a], { encoding: 'utf8' });
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  git('init', '-q'); git('config', 'gc.auto', '0'); git('config', 'maintenance.auto', 'false'); git('add', '.'); git('commit', '-qm', 'base');
  const env = { PATH: process.env.PATH, HOME: base, CLAUDE_CODE_SESSION_ID: 'plan-e2e', DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', REVIEW_PAGE_LANGUAGE: 'en', ...extra };
  const cli = (cmd, v = {}) => dod(cmd, { files: [], ...v }, env);
  /** The real command -> { code, out, err }. */
  const real = (args, input) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env, input, encoding: 'utf8' });
    return { code: r.status, out: r.stdout ? JSON.parse(r.stdout) : null, err: r.stderr };
  };
  const { run } = cli('open', { repo, slug: 'csv' });
  const put = (name, text) => { writeFileSync(join(run, name), text, { mode: 0o600 }); return join(run, name); };
  put('questions.md', QUESTIONS);
  put('answers.md', 'A1: B\ntime: t\n');
  put('ticket.md', TICKET);
  return { base, repo, env, cli, real, run, put, file: put('dod.json', JSON.stringify(DOD)), at: name => join(run, name) };
}

/** What one question or choice of a page shows: from its data-item to the end of its section. */
function part(page, id) {
  const html = read(page), from = html.indexOf(`<section class="item" data-item="${id}"`);
  return from < 0 ? '' : html.slice(from, html.indexOf('</section>', from));
}
const codeIn = (page, id) => new RegExp(`data-item="${id}" data-code="([0-9a-f]+)"`).exec(read(page))?.[1];

// ---------------------------------------------------------------- page 1
/** A run with the board question last, and board.json in another folder, as the run folder of dev-workflow is. */
function withBoard(t, extra) {
  const s = setup(t, extra), dir = join(s.base, 'workflow-run'), board = join(dir, 'board.json');
  mkdirSync(dir);
  s.put('questions.md', QUESTIONS + BOARD_QUESTION);
  s.put('answers.md', '');
  const save = (value, name = 'board.json') => writeFileSync(join(dir, name), typeof value === 'string' ? value : JSON.stringify(value));
  save(BOARD);
  return { ...s, dir, board, save, page: s.at('questions.html') };
}

describe('question page with the board question', () => {
  // RoundOne / happy
  it('should show the concept and the diagram above the options of the last question when the board is given', t => {
    const s = withBoard(t), r = s.cli('questions', { board: s.board });
    assert.deepEqual([r.ok, r.page, r.open], [true, s.page, ['Q1', 'Q2']]);
    const last = part(s.page, 'Q2'), concept = last.indexOf('Export a report as <strong>CSV</strong> from sales');
    const diagram = last.indexOf('<pre class="mermaid">flowchart LR\n  button --&gt; stream</pre>');
    assert.ok(concept > 0 && diagram > concept && last.indexOf('name="Q2"') > diagram);
    assert.ok(part(s.page, 'Q1').includes('name="Q1"') && !part(s.page, 'Q1').includes('<strong>CSV</strong>'));
    assert.match(read(s.page), /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/mermaid@/);
    assert.equal(read(s.page).match(/id="copy"/g).length, 1, 'one line answers all');
  });

  // RoundOne / edge
  it('should keep the concept in the folded question when the board question is answered', t => {
    const s = withBoard(t);
    s.put('answers.md', 'A1: B\ntime: 2026-01-05T10:00:00Z\n\nA2: A\ntime: 2026-01-05T10:00:00Z\n');
    const r = s.cli('questions', { board: s.board });
    assert.deepEqual([r.ok, r.answered, r.open], [true, ['Q1', 'Q2'], []]);
    const html = read(s.page), from = html.indexOf('data-done="Q2"');
    assert.ok(html.slice(from, html.indexOf('</details>', from)).includes('<strong>CSV</strong>'));
  });

  // RoundOne / edge
  it('should show no concept when the board is not given', t => {
    const s = withBoard(t);
    assert.equal(s.cli('questions').ok, true);
    assert.ok(part(s.page, 'Q2').includes('name="Q2"') && !read(s.page).includes('<strong>CSV</strong>'));
  });

  // RoundOne / fail
  it('should refuse and write no page when the board does not say its concept', t => {
    const s = withBoard(t);
    for (const concept of [undefined, 5, '  ']) {
      s.save({ ...BOARD, concept });
      const r = s.cli('questions', { board: s.board });
      assert.deepEqual([r.ok, r.errors], [false, ['the board has no concept: say what the work is in a sentence or two']]);
      assert.ok(!existsSync(s.page));
    }
  });

  // RoundOne / fail
  it('should refuse and write no page when a question comes after the board question', t => {
    const s = withBoard(t);
    s.put('questions.md', QUESTIONS + BOARD_QUESTION + BOARD_QUESTION.replace('Q2', 'Q3'));
    const r = s.cli('questions', { board: s.board });
    assert.equal(r.ok, false);
    assert.equal(r.errors.length, 1);
    assert.match(r.errors[0], /\bQ2\b/);
    assert.ok(!existsSync(s.page));
  });

  // BoardSame / fail
  it('should refuse with each difference and write no page when id, letters or recommended option differ', t => {
    const s = withBoard(t), [a, b] = BOARD.variants;
    for (const [value, count, named] of [
      [{ ...BOARD, question: 'Q7' }, 1, /\bQ7\b/],
      [{ ...BOARD, variants: [b, a] }, 1, /B\W*A/],
      [{ ...BOARD, variants: [a, b, { ...b, id: 'C' }] }, 1, /A\W*B\W*C/],
      [{ ...BOARD, recommended: 'B' }, 1, /\bB\b/],
      [{ ...BOARD, variants: [a, b, { ...b, id: 'C' }], recommended: 'C' }, 2, /\bC\b/],
    ]) {
      s.save(value);
      const r = s.cli('questions', { board: s.board });
      assert.equal(r.ok, false, JSON.stringify(value));
      assert.equal(r.errors.length, count, r.errors.join('\n'));
      assert.match(r.errors.join('\n'), named);
      assert.ok(!existsSync(s.page));
    }
  });

  // BoardSame / fail
  it('should exit 1 when the board differs, is missing or is not JSON, and 0 when it is the same', t => {
    const s = withBoard(t), code = file => s.real(['questions', '--board', file]).code;
    assert.equal(code(s.board), 0);
    assert.equal(code(join(s.dir, 'none.json')), 1);
    s.save({ ...BOARD, recommended: 'B' });
    assert.equal(code(s.board), 1);
    s.save('{ not json');
    assert.equal(code(s.board), 1);
  });

  // BoardSame / edge
  it('should ask for the board copy with exit 3 when the page is in Thai and the copy is missing or older', t => {
    const s = withBoard(t, { REVIEW_PAGE_LANGUAGE: 'th' }), copy = join(s.dir, 'board.th.json');
    s.put('questions.th.md', (QUESTIONS + BOARD_QUESTION).replace('Which design?', 'เลือกแบบไหน'));
    const missing = s.real(['questions', '--board', s.board]);
    assert.deepEqual([missing.code, missing.out?.translate, missing.out?.page], [3, copy, undefined]);
    s.save({ ...BOARD, concept: 'ส่งออกรายงาน' }, 'board.th.json');
    const shown = s.cli('questions', { board: s.board });
    assert.deepEqual([shown.ok, shown.page], [true, s.page]);
    assert.ok(part(s.page, 'Q2').includes('ส่งออกรายงาน') && !read(s.page).includes('<strong>CSV</strong>'));
    s.save({ ...BOARD, concept: 'Export a report as XLSX' });
    const older = s.real(['questions', '--board', s.board]);
    assert.deepEqual([older.code, older.out?.translate, older.out?.page], [3, copy, undefined]);
    assert.ok(!existsSync(s.page), 'no old page stays');
  });

  // BoardSame / edge
  it('should give the errors and no page when the Thai copy of the board is not JSON or holds no concept', t => {
    const s = withBoard(t, { REVIEW_PAGE_LANGUAGE: 'th' });
    s.put('questions.th.md', QUESTIONS + BOARD_QUESTION);
    for (const [copy, error] of [['{ not json', /^the board copy: /], ['null', /^the board has no concept/]]) {
      s.save(BOARD, 'board.th.json');
      assert.equal(s.cli('questions', { board: s.board }).page, s.page);
      s.save(copy, 'board.th.json');
      const r = s.cli('questions', { board: s.board });
      assert.deepEqual([r.ok, r.errors.length], [false, 1]);
      assert.match(r.errors[0], error);
      assert.ok(!existsSync(s.page));
    }
  });

  // RoundOne / edge
  it('should show the concept alone when the board has no diagram', t => {
    const s = withBoard(t);
    s.save({ ...BOARD, diagram: undefined });
    assert.equal(s.cli('questions', { board: s.board }).ok, true);
    assert.ok(part(s.page, 'Q2').includes('<strong>CSV</strong>') && !read(s.page).includes('class="mermaid"'));
  });

  // BoardSame / edge
  it('should still compare the board but write no page when the pages are off', t => {
    const s = withBoard(t, { DOD_REVIEW_HTML_ENABLED: 'false' });
    assert.deepEqual(s.cli('questions', { board: s.board }), { ok: true, questions: s.at('questions.md') });
    s.save({ ...BOARD, recommended: 'B' });
    assert.equal(s.cli('questions', { board: s.board }).ok, false);
    assert.ok(!existsSync(s.page));
  });
});

// ---------------------------------------------------------------- page 2
/** The ADR with a filled Interface and, unless ticket is false, the rendered ticket. */
function drafted(t, { ticket = true, extra } = {}) {
  const s = setup(t, extra);
  const { adr } = s.cli('adr', { dod: s.file });
  writeFileSync(adr, read(adr).replace('## Interface\n', () => `## Interface\n\n${IFACE}\n`));
  if (ticket) assert.equal(s.cli('render', { dod: s.file }).ok, true);
  return { ...s, adr, edit: (from, to) => { assert.ok(read(adr).includes(from), from); writeFileSync(adr, read(adr).replaceAll(from, () => to)); } };
}
const makePlan = (s, v = { merge: true }) => {
  const r = s.cli('plan', { dod: s.file, ...v });
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  return r;
};
const planned = (t, { merge = true, notCounted, ...opts } = {}) => {
  const s = drafted(t, opts), made = makePlan(s, { merge, ...(notCounted ? { 'not-counted': notCounted } : {}) });
  return { ...s, ...made, c: `#${made.code}`, say: line => s.cli('approval', { line }) };
};
const nothingSaved = (s, why) => assert.deepEqual([existsSync(s.at('plan.json')), existsSync(s.at('approvals.md')), ticketApproved(s.run)], [false, false, false], why);

describe('plan page', () => {
  // PlanPage / happy
  it('should write one page with the DoD, the Interface, the ticket and one approval when all checks pass', t => {
    const s = drafted(t), r = makePlan(s, {});
    assert.deepEqual([r.plan, r.page], [s.at('plan.md'), s.at('plan.html')]);
    assert.match(r.code, HEX);
    const text = read(r.plan);
    for (const words of ['the sales page has an export button', IFACE, read(s.at('ticket-new.md')).trim()]) assert.ok(text.includes(words), words);
    assert.equal(codeOf(text), r.code);
    const html = read(r.page);
    for (const words of ['the sales page has an export button', 'Command <code>export</code>', '<pre class="mermaid">', 'Staff open it in Excel.']) assert.ok(html.includes(words), words);
    assert.equal(codeIn(r.page, 'Plan'), r.code);
    assert.deepEqual([...part(r.page, 'Plan').matchAll(/type="radio" name="Plan" value="(\w)"/g)].map(m => m[1]), ['A', 'B']);
    assert.doesNotMatch(html, /type="radio"[^>]*checked/);
  });

  // PlanPage / edge
  it('should make a plan with no ticket part when no ticket was rendered', t => {
    const s = planned(t, { ticket: false });
    assert.ok(!read(s.plan).includes('Staff open it in Excel.'));
    assert.equal(s.say(`Plan A ${s.c}`).ok, true);
    assert.equal(json(s.at('plan.json')).ticket, null);
    assert.equal(ticketApproved(s.run), false);
  });

  // PlanPage / fail
  it('should give the errors and make no plan when the Interface is empty or a check fails', t => {
    const made = s => existsSync(s.at('plan.md')) || existsSync(s.at('plan.html'));
    const cases = [
      ['the Interface', s => writeFileSync(s.adr, read(s.adr).replace(IFACE, () => '')), /Interface/],
      ['check', s => s.put('dod.json', JSON.stringify({ ...DOD, unconfirmed: ['the file name'] })), /./],
      ['adr-check', s => s.edit('Which pages?', 'What?'), /./],
      ['ticket-check', s => s.put('ticket-new.md', read(s.at('ticket-new.md')).replace('Staff open it in Excel.', '')), /original sentence dropped: Staff open it in Excel\./],
      ['the checklist', s => s.put('ticket-new.md', read(s.at('ticket-new.md')).split('\n').filter(l => !l.startsWith('- [ ]')).join('\n')), /AC1 has no checklist line/],
    ];
    for (const [name, breakIt, error] of cases) {
      const s = drafted(t);
      breakIt(s);
      const r = s.cli('plan', { dod: s.file, merge: true });
      assert.equal(r.ok, false, name);
      assert.match(r.errors.join('\n'), error, name);
      assert.ok(!made(s), name);
    }
  });

  // PlanPage / fail
  it('should exit 1 when there is no ADR yet, 2 when no DoD is named and 0 when the plan is made', t => {
    const s = setup(t);
    assert.equal(s.real(['plan', '--dod', s.file]).code, 1);
    const usage = s.real(['plan']);
    assert.equal(usage.code, 2);
    assert.match(usage.err, /plan needs --dod/);
    const ready = drafted(t), r = ready.real(['plan', '--dod', ready.file, '--merge', '--not-counted', 'exam-gate']);
    assert.equal(r.code, 0, r.err);
    assert.equal(codeIn(r.out.page, 'Merge'), r.out.code);
  });

  // PlanPage / edge
  it('should ask for the Thai copy, then show it with the code of the English text, when the page is in Thai', t => {
    const s = drafted(t, { extra: { REVIEW_PAGE_LANGUAGE: 'th' } });
    s.put('ticket-new.th.md', `# งานใหม่\n\n${read(s.at('ticket-new.md'))}`); // a copy keeps each id of its source (ADR 0053)
    const first = s.real(['plan', '--dod', s.file, '--merge']);
    assert.deepEqual([first.code, first.out?.translate, first.out?.page], [3, s.at('plan.th.md'), undefined]);
    s.put('plan.th.md', `# แผนงาน\n\nคำสั่ง \`export\`\n\n${read(s.at('plan.md'))}`);
    const { page, code } = makePlan(s);
    assert.ok(read(page).includes('คำสั่ง <code>export</code>') && read(page).includes('อนุมัติตามนี้'));
    assert.match(part(page, 'Merge'), /[\u0E00-\u0E7F]/);
    assert.deepEqual([code, codeIn(page, 'Plan')], [codeOf(read(s.at('plan.md'))), code]);
  });
});

describe('merge choice of the plan', () => {
  // MergeChoice / happy
  it('should ask A, B or C with the code of the plan and name what is not counted when merge is on', t => {
    const s = planned(t, { notCounted: 'exam-gate' });
    assert.equal(codeIn(s.page, 'Merge'), s.code);
    assert.deepEqual([...part(s.page, 'Merge').matchAll(/type="radio" name="Merge" value="(\w)">/g)].map(m => m[1]), ['A', 'B', 'C']);
    assert.ok(read(s.plan).includes('exam-gate') && read(s.page).includes('exam-gate'));
  });

  // MergeChoice / happy
  it('should save the choice of the line when the plan is approved with A, B or C', t => {
    const s = planned(t);
    for (const pick of ['A', 'B', 'C']) {
      assert.deepEqual(s.say(`Plan A ${s.c}, Merge ${pick} ${s.c}`), { ok: true, what: 'plan', approved: true, merge: pick, note: '' });
      assert.equal(json(s.at('plan.json')).merge, pick);
    }
  });

  // MergeChoice / edge
  it('should mean ask me when the line has no merge part or nothing was picked there', t => {
    const s = planned(t);
    for (const line of [`Plan A ${s.c}`, `Plan A ${s.c}, Merge ? ${s.c}`]) {
      assert.deepEqual(s.say(line), { ok: true, what: 'plan', approved: true, merge: 'C', note: '' }, line);
      assert.equal(json(s.at('plan.json')).merge, 'C');
    }
  });

  // MergeChoice / fail
  it('should show no merge choice and refuse A and B when the page was made without it', t => {
    const s = planned(t, { merge: false });
    assert.equal(part(s.page, 'Merge'), '');
    for (const pick of ['A', 'B']) assert.equal(s.say(`Plan A ${s.c}, Merge ${pick} ${s.c}`).ok, false, pick);
    nothingSaved(s);
    assert.equal(s.say(`Plan A ${s.c}`).merge, 'C');
  });

  // MergeChoice / fail
  it('should save nothing when the merge part stands without an approved plan or carries a note', t => {
    const s = planned(t);
    for (const line of [`Merge A ${s.c}`, `Merge B ${s.c}`, `Merge C ${s.c}`, `Plan B ${s.c}: rename it, Merge A ${s.c}`, `Plan B ${s.c}: rename it, Merge B ${s.c}`,
      `Plan ? ${s.c}, Merge A ${s.c}`, `Plan A ${s.c}, Merge A ${s.c}: but wait for me`, `Plan A ${s.c}, Merge B ${s.c}: not on Friday`]) {
      const r = s.say(line);
      assert.equal(r.ok, false, line);
      assert.ok(r.errors.length > 0, line);
      nothingSaved(s, line);
    }
  });
});

describe('approval of the plan', () => {
  // PlanBound / happy
  it('should save the plan with the code of each part and open the ticket when the line holds the code of the plan', t => {
    const s = planned(t, { notCounted: 'exam-gate,nightly' }), line = `Plan A ${s.c}, Merge B ${s.c}`;
    assert.deepEqual(s.say(`  ${line}\n`), { ok: true, what: 'plan', approved: true, merge: 'B', note: '' });
    const saved = json(s.at('plan.json'));
    assert.deepEqual(saved, { code: s.code, dod: saved.dod, interface: codeOf(interfaceOf(read(s.adr))), ticket: saved.ticket, merge: 'B', notCounted: ['exam-gate', 'nightly'], line, time: saved.time });
    for (const code of [saved.dod, saved.ticket]) assert.match(code, HEX);
    assert.match(saved.time, ISO);
    assert.equal(statSync(s.at('plan.json')).mode & 0o777, 0o600);
    assert.ok(read(s.at('approvals.md')).startsWith(`${line}\ntime: `));
    assert.equal(ticketApproved(s.run), true);
  });

  // PlanBound / fail
  it('should save nothing when the DoD, the Interface or the ticket changed after the page', t => {
    for (const [name, change] of [
      ['dod', s => s.edit('the sales page has an export button', 'the sales page has an export link')],
      ['interface', s => s.edit('Command `export`.', 'Command `exports`.')],
      ['ticket', s => s.put('ticket-new.md', `${read(s.at('ticket-new.md'))}One more line.\n`)],
      ['no ticket any more', s => rmSync(s.at('ticket-new.md'))],
    ]) {
      const s = planned(t);
      change(s);
      for (const line of [`Plan A ${s.c}`, `Plan A ${s.c}, Merge A ${s.c}`]) assert.equal(s.say(line).ok, false, `${name}: ${line}`);
      nothingSaved(s, name);
    }
  });

  // PlanBound / fail
  it('should save nothing when a code is wrong, the shape is wrong or a note is missing or not allowed', t => {
    const s = planned(t), bad = `#${s.code.replace(/^./, x => (x === '0' ? '1' : '0'))}`;
    for (const line of [`Plan A ${bad}`, `Plan A ${bad}, Merge B ${bad}`, `Plan A ${s.c}, Merge B ${bad}`, `Plan A ${bad}, Merge B ${s.c}`, 'Plan A', `Plan C ${s.c}`, `Plan ? ${s.c}`,
      `Plan A ${s.c}0`, `x Plan A ${s.c}`, `Plan A ${s.c}, Merge D ${s.c}`, `Plan A ${s.c}, Merge A`, `Plan A ${s.c}: but rename it`, `Plan A ${s.c}: but rename it, Merge A ${s.c}`, `Plan B ${s.c}`, `Plan B ${s.c}, Merge C ${s.c}`]) {
      const r = s.say(line);
      assert.equal(r.ok, false, line);
      assert.ok(r.errors.length > 0, line);
      nothingSaved(s, line);
    }
  });

  // PlanBound / fail
  it('should save nothing when no plan was made yet', t => {
    const s = drafted(t);
    assert.equal(s.cli('approval', { line: 'Plan A #1a2b3c4d5e6f' }).ok, false);
    nothingSaved(s);
    assert.match(s.cli('approval', { line: 'Plan A #1a2b3c4d5e6f' }).errors.join('\n'), /plan/i);
  });

  // PlanBound / edge
  it('should save the plan when run.json of the run cannot be read', t => {
    const s = planned(t);
    s.put('run.json', '{"resumedFrom":');
    assert.equal(s.say(`Plan A ${s.c}`).ok, true);
    assert.equal(json(s.at('plan.json')).code, s.code);
  });

  // PlanBound / edge
  it('should keep the saved approval byte for byte when a later line is refused', t => {
    const s = planned(t);
    assert.equal(s.say(`Plan A ${s.c}, Merge B ${s.c}`).ok, true);
    const before = [read(s.at('plan.json')), read(s.at('approvals.md'))];
    assert.equal(s.say(`Plan A ${s.c}, Merge A #000000000000`).ok, false);
    assert.deepEqual([read(s.at('plan.json')), read(s.at('approvals.md'))], before);
  });

  // PlanBound / edge
  it('should accept the line when only another section of the ADR changed after the page', t => {
    const s = planned(t);
    s.edit('## Consequences\n', '## Consequences\n\nOne more sentence.\n');
    assert.equal(s.say(`Plan A ${s.c}`).ok, true);
  });

  // PlanBound / happy
  it('should take back the plan, the merge choice and the ticket when the user asks for a change', t => {
    for (const tail of ['', c => `, Merge C ${c}`]) {
      const s = planned(t), line = `Plan B ${s.c}: call it csv, not export${tail && tail(s.c)}`;
      assert.equal(s.say(`Plan A ${s.c}, Merge A ${s.c}`).ok, true);
      assert.equal(ticketApproved(s.run), true);
      assert.deepEqual(s.say(line), { ok: true, what: 'plan', approved: false, merge: null, note: 'call it csv, not export' });
      const saved = json(s.at('plan.json'));
      assert.deepEqual(saved, { takenBack: true, line, time: saved.time });
      assert.match(saved.time, ISO);
      assert.equal(ticketApproved(s.run), false);
      assert.ok(read(s.at('approvals.md')).includes(`${line}\ntime: `));
    }
  });

  // PlanBound / edge
  it('should approve again when a new plan is made after the first was taken back', t => {
    const s = planned(t);
    s.say(`Plan B ${s.c}: rename the command`);
    s.edit('Command `export`.', 'Command `csv`.');
    const { code } = makePlan(s);
    assert.notEqual(code, s.code);
    assert.equal(s.say(`Plan A ${s.c}`).ok, false, 'the old line stays void');
    assert.equal(s.say(`Plan A #${code}`).ok, true);
    assert.equal(json(s.at('plan.json')).code, code);
  });

  // PlanBound / edge
  it('should exit 0 for a good line and 1 for a refused one when the line comes on stdin', t => {
    const s = planned(t), send = line => s.real(['approval', '--line', '-'], `${line}\n`);
    assert.equal(send(`Plan A #000000000000, Merge A ${s.c}`).code, 1);
    nothingSaved(s);
    const good = send(`Plan A ${s.c}, Merge A ${s.c}`);
    assert.deepEqual([good.code, good.out], [0, { ok: true, what: 'plan', approved: true, merge: 'A', note: '' }]);
  });
});

describe('approval line fuzz', () => {
  // MergeChoice / edge
  it('should never accept merge A or B when the line has a wrong code or no approved plan', t => {
    const s = planned(t), wrong = '#0123456789ab', good = `Plan A ${s.c}, Merge B ${s.c}`;
    let seed = 155;
    const pick = list => list[(seed = (seed * 48271) % 2147483647) % list.length];
    const pieces = ['Plan', 'Merge', 'Ticket', 'plan', ' ', ' ', ', ', ',', ': ', 'A', 'B', 'C', '?', s.c, s.c, wrong, `${s.c}0`, s.c.slice(0, -1), 'note', '\n', '"'];
    const codes = [s.c, s.c, s.c, wrong, s.c.toUpperCase(), ''], picks = ['A', 'A', 'B', 'C', '?', ''];
    const near = () => `${pick(['Plan ', 'Plan ', 'Plan ', 'Plan', ''])}${pick(picks)} ${pick(codes)}${pick([', ', ', ', ',', ' ', ': x, ', '\n'])}${pick(['Merge ', 'Merge ', 'merge ', ''])}${pick(picks)} ${pick(codes)}${pick(['', '', '', ': x', '0', ' '])}`;
    const random = () => Array.from({ length: 9 }, () => pick(pieces)).join('');
    const mutated = () => { const at = pick([...good].map((_, i) => i)); return good.slice(0, at) + pick(['', 'x', '0', ' ', 'A', 'B', '#']) + good.slice(at + 1); };
    let accepted = 0, refused = 0;
    for (let i = 0; i < 600; i++) {
      const line = [near, random, mutated][i % 3](), r = s.say(line);
      if (!r.ok) { refused++; continue; }
      if (r.merge !== 'A' && r.merge !== 'B') continue;
      accepted++;
      const at = `${JSON.stringify(line)} gave ${JSON.stringify(r)}`;
      assert.ok(new RegExp(`(?<!\\w)Plan A ${s.c}(?!\\w)`).test(line), at);
      assert.ok(new RegExp(`(?<!\\w)Merge ${r.merge} ${s.c}(?!\\w)`).test(line), at);
      assert.deepEqual([...new Set(line.match(/#\w*/g))], [s.c], at);
      assert.equal(json(s.at('plan.json')).merge, r.merge, at);
    }
    assert.ok(accepted > 0 && refused > 0, `accepted ${accepted}, refused ${refused}: the lines must hold both kinds`);
  });
});

describe('resume of a run with a plan', () => {
  // PlanBound / edge
  it('should copy the plan text and leave the approval with the user when an old run goes on', t => {
    const s = planned(t);
    assert.equal(s.say(`Plan A ${s.c}, Merge A ${s.c}`).ok, true);
    s.cli('close');
    const next = s.cli('open', { repo: s.repo, slug: 'csv', resume: true, files: [s.run] });
    assert.deepEqual([next.copied.includes('plan.md'), next.copied.includes('plan.json')], [true, false]);
    assert.equal(read(join(next.run, 'plan.md')), read(s.at('plan.md')));
    assert.deepEqual([existsSync(join(next.run, 'plan.json')), ticketApproved(next.run)], [false, false]);
    const again = s.cli('plan', { dod: join(next.run, 'dod.json'), merge: true });
    assert.equal(again.code, s.code, 'the same texts give the same code');
    assert.equal(s.say(`Plan A ${s.c}`).ok, true);
    assert.equal(json(join(next.run, 'plan.json')).merge, 'C');
  });

  // PlanBound / fail
  it('should take the plan back in each older run when the user says no in a resumed one', t => {
    const s = planned(t), first = s.run;
    s.say(`Plan A ${s.c}, Merge A ${s.c}`);
    s.cli('close');
    const second = s.cli('open', { repo: s.repo, slug: 'csv', resume: true, files: [first] }).run;
    s.cli('close');
    const third = s.cli('open', { repo: s.repo, slug: 'csv', resume: true, files: [second] }).run;
    s.cli('plan', { dod: join(third, 'dod.json'), merge: true });
    assert.equal(s.say(`Plan B ${s.c}: other names`).ok, true);
    for (const run of [first, second, third]) assert.equal(json(join(run, 'plan.json')).takenBack, true, run);
    s.say(`Plan A ${s.c}, Merge B ${s.c}`);
    for (const run of [first, second, third]) assert.equal(json(join(run, 'plan.json')).merge, 'B', run);
  });

  // PlanBound / edge
  it('should write only its own plan when run.json names a folder that is no older run', t => {
    const s = planned(t), meta = json(s.at('run.json')), other = join(s.repo, 'elsewhere');
    mkdirSync(other);
    for (const from of [other, s.run, join(dirname(s.run), 'gone'), 7]) {
      writeFileSync(s.at('run.json'), JSON.stringify({ ...meta, resumedFrom: from }));
      assert.equal(s.say(`Plan A ${s.c}`).ok, true, String(from));
      assert.deepEqual([existsSync(join(other, 'plan.json')), existsSync(join(dirname(s.run), 'gone')), json(s.at('plan.json')).merge], [false, false, 'C']);
    }
  });
});
