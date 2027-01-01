// The Interface and ticket pages and the approval line (ADR 0033, A15 A23), through dod.mjs run() in-process on a throwaway git repo, and the
// real dod-guard hook: the line the page copies opens the ticket for that exact text only.
// flags: defaults (the guard flag is on in the hook tests)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { approval, codeOf, interfaceOf } from './approval.mjs';
import { questionsCmd, run as dod } from './dod.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOOK = join(HERE, '..', '..', 'hooks', 'dod-guard.mjs');
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'dod-approval-')));
const u = question => ({ kind: 'user', ref: 'A1', quote: 'B', question });
const Q1 = 'Q1 Which pages? (B) sales';
const DOD = {
  slug: 'csv', ticket: { system: 'github', ref: 'acme/web#1' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'the sales page has an export button', source: u(Q1) }],
  why: { text: 'sales staff retype reports', source: u(Q1) },
  outcomes: [{ id: 'O1', metric: 'reports retyped', baseline: '20', target: '0', provenBy: ['AC1'], source: u(Q1) }],
  costOfInaction: { text: 'two hours a week', source: u(Q1) },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k === 'nonGoals' || k === 'testTiers' ? ['x'] : 'x', source: u(Q1) }])),
  unconfirmed: [],
};
const QUESTIONS = 'brief: export reports\n\nQ1: Which pages?\nsource: the ticket\n(A) both\n  + a\n  - b\n(B) sales\n  + c\n  - d\ndoing: d\nwhy: w\ngain: g\nrecommended: B, r\ntime: t\n';
const TICKET = 'Export the sales report.\nStaff open it in Excel.\n';

let count = 0;
function setup(extra = {}) {
  const base = join(tmp, String(++count)), repo = join(base, 'repo'), session = `approval-${count}`;
  mkdirSync(repo, { recursive: true });
  const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a], { encoding: 'utf8' });
  writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');
  const env = { PATH: process.env.PATH, HOME: base, CLAUDE_CODE_SESSION_ID: session, DOD_MARKER_DIR: join(base, 'm'), DOD_RUN_BASE: join(base, 'r'), DOD_CONFIG_DIR: join(base, 'c'), DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false', REVIEW_PAGE_LANGUAGE: 'en', ...extra };
  const cli = (cmd, v = {}) => dod(cmd, { files: [], ...v }, env);
  const { run } = cli('open', { repo, slug: 'csv' });
  const file = join(run, 'dod.json');
  writeFileSync(join(run, 'questions.md'), QUESTIONS);
  writeFileSync(join(run, 'answers.md'), 'A1: B\ntime: t\n');
  writeFileSync(join(run, 'ticket.md'), TICKET);
  writeFileSync(file, JSON.stringify(DOD));
  const hook = command => {
    const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify({ session_id: session, tool_name: 'Bash', tool_input: { command }, cwd: repo }), env: { ...env, DOD_GUARD_ENABLED: 'true' }, encoding: 'utf8' });
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : { permissionDecision: 'allow' };
  };
  return { run, repo, file, cli, hook, env, session };
}
const read = f => readFileSync(f, 'utf8');
/** The line the page copies for a pick, built from the page itself as its script does. */
const lineOf = (page, pick) => { const [, id, code] = /data-item="(\w+)" data-code="([0-9a-f]+)"/.exec(read(page)); return `${id} ${pick} #${code}`; };
const post = run => `gh issue edit 1 --body-file ${join(run, 'ticket-new.md')}`;

function ticket(s) {
  assert.equal(s.cli('render', { dod: s.file }).ok, true);
  const r = s.cli('ticket-check', { dod: s.file });
  assert.deepEqual(r, { ok: true, page: join(s.run, 'ticket.html') });
  return r.page;
}
function withInterface(s, body) {
  const { adr } = s.cli('adr', { dod: s.file });
  writeFileSync(adr, read(adr).replace('## Interface\n', () => `## Interface\n\n${body}\n`));
  return adr;
}

describe('interface page', () => {
  // Interface / happy
  it('should write interface.html with the section, its diagram and an approve or change picker when adr-check passes', () => {
    const s = setup();
    const adr = withInterface(s, 'Command `export`.\n\n```mermaid\nflowchart LR\n  a --> b\n```');
    assert.deepEqual(s.cli('adr-check', { dod: s.file }), { ok: true, adr, page: join(s.run, 'interface.html') });
    const html = read(join(s.run, 'interface.html'));
    assert.ok(html.includes('<title>Interface</title>') && html.includes('<h1 id="interface-csv">Interface: csv</h1>'));
    assert.ok(html.includes('Command <code>export</code>') && html.includes('<pre class="mermaid">flowchart LR\n  a --&gt; b</pre>'));
    assert.ok(!html.includes('Consequences'), 'only the Interface section');
    assert.ok(html.includes('Do you approve this text?') && html.includes('Approve as it is') && html.includes('Ask for a change (write it in the note)'));
    assert.ok(!/type="radio"[^>]*checked/.test(html), 'nothing is approved before the user picks');
    const code = codeOf(interfaceOf(read(adr)));
    assert.ok(html.includes(`data-item="Interface" data-code="${code}"`));
    assert.deepEqual(s.cli('approval', { line: `Interface A #${code}` }), { ok: true, what: 'interface', approved: true, note: '' });
    assert.match(read(join(s.run, 'approvals.md')), new RegExp(`^Interface A #${code}\ntime: \\d{4}-\\d\\d-\\d\\dT[\\d:.]+Z\n\n$`));
  });

  // Interface / fail
  it('should not approve when the Interface changed after its page was made', () => {
    const s = setup();
    const adr = withInterface(s, 'Command `export`.');
    const { page } = s.cli('adr-check', { dod: s.file });
    const line = lineOf(page, 'A');
    writeFileSync(adr, read(adr).replace('Command `export`.', 'Command `exports`.'));
    assert.deepEqual(s.cli('approval', { line }), { ok: false, errors: [`${line.split(' ')[2]} is not the Interface text as it is now: send the user the new page, they approve that one`] });
    assert.ok(!existsSync(join(s.run, 'approvals.md')));
  });

  // Interface / edge
  it('should write no page and say why when the Interface section is still empty', () => {
    const s = setup();
    const { adr } = s.cli('adr', { dod: s.file });
    assert.deepEqual(s.cli('adr-check', { dod: s.file }), { ok: true, adr, pageWarning: 'the ## Interface section is empty: no page to approve yet' });
    assert.ok(!existsSync(join(s.run, 'interface.html')));
  });

  // Interface / edge
  it('should ask for the thai copy, then show it, when the page language is th', () => {
    const s = setup({ REVIEW_PAGE_LANGUAGE: 'th' });
    withInterface(s, 'Command `export`.');
    const first = s.cli('adr-check', { dod: s.file });
    assert.deepEqual([first.ok, first.page, first.translate], [true, undefined, join(s.run, 'interface.th.md')]);
    writeFileSync(join(s.run, 'interface.th.md'), '# Interface\n\nคำสั่ง `export`\n');
    const { page } = s.cli('adr-check', { dod: s.file });
    assert.ok(read(page).includes('คำสั่ง <code>export</code>') && read(page).includes('อนุมัติตามนี้'));
    assert.equal(s.cli('approval', { line: lineOf(page, 'A') }).approved, true, 'the code is of the English text, whatever the page shows');
  });

  // Interface / edge
  it('should add no field and write no page when DOD_REVIEW_HTML_ENABLED is false', () => {
    const s = setup({ DOD_REVIEW_HTML_ENABLED: 'false' });
    const adr = withInterface(s, 'Command `export`.');
    assert.deepEqual(s.cli('adr-check', { dod: s.file }), { ok: true, adr });
    s.cli('render', { dod: s.file });
    assert.deepEqual(s.cli('ticket-check', { dod: s.file }), { ok: true });
    assert.ok(!readdirSync(s.run).some(f => f.endsWith('.html')) && !existsSync(join(s.run, 'interface.md')));
  });
});

describe('ticket page', () => {
  // Ticket / happy
  it('should write ticket.html with the new text, the changed lines marked and the picker when ticket-check passes', () => {
    const s = setup();
    const page = ticket(s);
    const html = read(page), text = read(join(s.run, 'ticket-new.md'));
    assert.ok(html.includes('<title>Ticket</title>') && html.includes('The exact text to post, with the changes marked'));
    assert.ok(html.includes('<ins title="added">+ ## Why</ins>') && html.includes('<ins title="added">+ - [ ] AC1 the sales page has an export button</ins>'));
    const exact = /<section class="changes">[^]*?<pre>([^]*?)<\/pre>/.exec(html)[1];
    const shown = exact.replace(/<del [^]*?<\/del>\n?/g, '').replace(/<ins [^>]*>\+ |<\/ins>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    assert.equal(shown, text.trimEnd(), 'the page shows every character that will be posted');
    assert.ok(html.includes(`data-item="Ticket" data-code="${codeOf(text)}"`));
  });

  // Ticket / fail
  it('should write no ticket page when the new text dropped an original sentence', () => {
    const s = setup();
    s.cli('render', { dod: s.file });
    writeFileSync(join(s.run, 'ticket-new.md'), read(join(s.run, 'ticket-new.md')).replace('Staff open it in Excel.', ''));
    const r = s.cli('ticket-check', { dod: s.file });
    assert.deepEqual(r, { ok: false, errors: ['original sentence dropped: Staff open it in Excel.'] });
    assert.ok(!existsSync(join(s.run, 'ticket.html')));
  });

  // Ticket / edge
  it('should need no copy when the ticket is written in the page language, and one when it is not', () => {
    const s = setup({ REVIEW_PAGE_LANGUAGE: 'th' });
    s.cli('render', { dod: s.file, lang: 'th' });
    assert.deepEqual(s.cli('ticket-check', { dod: s.file }), { ok: true, page: join(s.run, 'ticket.html') });
    s.cli('render', { dod: s.file });
    assert.equal(s.cli('ticket-check', { dod: s.file }).translate, join(s.run, 'ticket-new.th.md'));
    writeFileSync(join(s.run, 'ticket-new.th.md'), `# งานใหม่\n\n${read(join(s.run, 'ticket-new.md'))}`); // the copy keeps each id of the source (ADR 0053)
    const { page } = s.cli('ticket-check', { dod: s.file });
    assert.ok(read(page).includes('งานใหม่</h1>'));
    assert.ok(read(page).includes('+ ## Why</ins>'), 'the exact English text is there too');
  });

  // Ticket / edge
  it('should write no page when ticket-check compares the posted ticket', () => {
    const s = setup();
    s.cli('render', { dod: s.file });
    assert.deepEqual(s.cli('ticket-check', { dod: s.file, posted: join(s.run, 'ticket-new.md') }), { ok: true });
    assert.ok(!existsSync(join(s.run, 'ticket.html')));
  });
});

describe('ticket approval line', () => {
  // TicketOk / happy
  it('should let the guard pass the post when the line copied from the page is saved', () => {
    const s = setup();
    const page = ticket(s);
    const denied = s.hook(post(s.run));
    assert.equal(denied.permissionDecision, 'deny');
    assert.match(denied.permissionDecisionReason, /Show the user the run's ticket\.html .* approval --line '<their line>'; or they run: node ".*dod\.mjs" approve/);
    assert.deepEqual(s.cli('approval', { line: `  ${lineOf(page, 'A')}\n` }), { ok: true, what: 'ticket', approved: true, note: '' });
    assert.equal(s.hook(post(s.run)).permissionDecision, 'allow');
    assert.equal(statSync(join(s.run, 'approvals.md')).mode & 0o077, 0, 'private to the user');
  });

  // TicketOk / fail
  it('should keep the post denied when one character of the ticket changed after the page', () => {
    const s = setup();
    const line = lineOf(ticket(s), 'A');
    const f = join(s.run, 'ticket-new.md');
    writeFileSync(f, `${read(f)}.`);
    assert.deepEqual(s.cli('approval', { line }), { ok: false, errors: [`${line.split(' ')[2]} is not the Ticket text as it is now: send the user the new page, they approve that one`] });
    assert.equal(s.hook(post(s.run)).permissionDecision, 'deny');
    assert.ok(!existsSync(join(s.run, 'approvals.md')));
  });

  // TicketOk / fail
  it('should deny the post again when the approved ticket changes or the user takes the approval back', () => {
    const s = setup();
    const page = ticket(s), f = join(s.run, 'ticket-new.md'), text = read(f);
    s.cli('approval', { line: lineOf(page, 'A') });
    writeFileSync(f, `${text}x`);
    assert.equal(s.hook(post(s.run)).permissionDecision, 'deny');
    writeFileSync(f, text);
    assert.equal(s.hook(post(s.run)).permissionDecision, 'allow');
    assert.deepEqual(s.cli('approval', { line: `${lineOf(page, 'B')}: shorter, please` }), { ok: true, what: 'ticket', approved: false, note: 'shorter, please' });
    assert.equal(s.hook(post(s.run)).permissionDecision, 'deny');
    assert.match(read(join(s.run, 'approvals.md')), /^Ticket A #\w+\ntime: \S+\n\nTicket B #\w+: shorter, please\ntime: \S+\n\n$/);
  });

  // TicketOk / fail
  it('should approve nothing when the line is not exactly one from the page', () => {
    const s = setup();
    const line = lineOf(ticket(s), 'A'), code = line.split(' ')[2];
    const shape = 'not an approval line: copy it from the page, as in Ticket A #1a2b3c4d5e6f, or Ticket B #1a2b3c4d5e6f: what to change';
    for (const [bad, error] of [['Ticket A', shape], ['ok', shape], [`Ticket ? ${code}`, shape], [`${line}0`, shape], [line.slice(0, -1), shape], [`x ${line}`, shape], [`Ticket C ${code}`, shape],
      [`${line}: `, shape], [`Ticket B ${code}`, 'Ticket B needs a note: say what to change after a colon'], [`Interface A ${code}`, `${code} is not the Interface text as it is now: send the user the new page, they approve that one`]]) {
      assert.deepEqual(s.cli('approval', { line: bad }), { ok: false, errors: [error] }, bad);
    }
    assert.ok(!existsSync(join(s.run, '.ticket-ok')) && !existsSync(join(s.run, 'approvals.md')));
  });

  // TicketOk / edge
  it('should keep an approved ticket open when the user asks for a change to the Interface', () => {
    const s = setup();
    s.cli('approval', { line: lineOf(ticket(s), 'A') });
    assert.deepEqual(s.cli('approval', { line: 'Interface B #000000000000: rename it' }), { ok: true, what: 'interface', approved: false, note: 'rename it' });
    assert.equal(s.hook(post(s.run)).permissionDecision, 'allow');
  });

  // TicketOk / edge
  it('should still deny the agent approve when the approval command exists', () => {
    const s = setup();
    ticket(s);
    assert.equal(s.hook(`node ${join(HERE, 'dod.mjs')} approve`).permissionDecision, 'deny');
    assert.equal(s.hook(`node ${join(HERE, 'dod.mjs')} approval --line "Ticket A #000000000000"`).permissionDecision, 'allow');
    assert.throws(() => s.cli('approval'), /approval needs --line TEXT: the line the user copied from the page/);
    assert.equal(s.cli('approve').approved.length, 64);
    assert.equal(s.hook(post(s.run)).permissionDecision, 'allow');
  });

  // TicketOk / edge
  it('should stamp the time it is given when a line is saved', () => {
    const s = setup();
    const line = lineOf(ticket(s), 'A');
    assert.equal(approval({ session: s.session, env: s.env, run: s.run, line, adr: '', now: new Date('2026-12-22T00:00:00Z') }).ok, true);
    assert.equal(read(join(s.run, 'approvals.md')), `${line}\ntime: 2026-12-22T00:00:00.000Z\n\n`);
  });
});

describe('approval that is not plain', () => {
  // TicketOk / fail
  it('should approve nothing when the approve line carries a note', () => {
    const s = setup(), line = `${lineOf(ticket(s), 'A')}: but drop line 3`;
    assert.deepEqual(s.cli('approval', { line }), { ok: false, errors: ['Ticket A has a note, so it is not a plain approval: read the note, then change the text and send the new page, or ask the user for the line without the note'] });
    assert.equal(s.hook(post(s.run)).permissionDecision, 'deny');
    assert.ok(!existsSync(join(s.run, 'approvals.md')));
  });

  // Interface / fail
  it('should approve no Interface when there is no Interface text yet', () => {
    const s = setup(), line = `Interface A #${codeOf('')}`;
    assert.equal(s.cli('approval', { line }).ok, false);
    assert.equal(s.cli('adr', { dod: s.file }).ok, true);
    assert.equal(s.cli('approval', { line }).ok, false);
  });

  // Interface / edge
  it('should approve the Interface of the page when the session was opened with another slug', () => {
    const s = setup();
    writeFileSync(s.file, JSON.stringify({ ...DOD, slug: 'export-csv' }));
    const { adr } = s.cli('adr', { dod: s.file });
    writeFileSync(adr, read(adr).replace(/^## Interface\n/m, '## Interface\n\n`export()` returns a CSV.\n'));
    const { page } = s.cli('adr-check', { dod: s.file });
    assert.deepEqual(s.cli('approval', { line: lineOf(page, 'A') }), { ok: true, what: 'interface', approved: true, note: '' });
  });

  // TicketOk / edge
  it('should keep every sign of the note when the line comes on stdin', () => {
    const s = setup(), line = `${lineOf(ticket(s), 'B')}: cap is $100, use \`date\` and "x"`;
    const r = spawnSync(process.execPath, [join(HERE, 'dod.mjs'), 'approval', '--line', '-'], { input: `${line}\n`, env: s.env, encoding: 'utf8' });
    assert.deepEqual(JSON.parse(r.stdout), { ok: true, what: 'ticket', approved: false, note: 'cap is $100, use `date` and "x"' });
    assert.ok(read(join(s.run, 'approvals.md')).startsWith(`${line}\ntime: `));
  });
});

describe('questions with the review-page skill', () => {
  // NeedSkill / fail
  it('should stop with the install line when the skill is not there', () => {
    assert.deepEqual(questionsCmd({ run: setup().run }, {}, null), { ok: false, errors: ['questions needs the review-page skill: npx skills add PNNutkung/skills --skill review-page'] });
  });

  // Lang / fail
  it('should list what is wrong in the copy when questions finds another letter there', () => {
    const s = setup({ REVIEW_PAGE_LANGUAGE: 'th' });
    writeFileSync(join(s.run, 'questions.th.md'), QUESTIONS.replace('(B) sales', '(C) sales'));
    const r = s.cli('questions');
    assert.equal(r.ok, false);
    assert.equal(r.errors[0], 'Q1: the copy has options A, C but the source has A, B');
  });

  // Interface / fail
  it('should write no Interface page when the draft lost an answer', () => {
    const s = setup(), { adr } = s.cli('adr', { dod: s.file });
    writeFileSync(adr, read(adr).replaceAll('Which pages?', 'What?'));
    const r = s.cli('adr-check', { dod: s.file });
    assert.equal(r.ok, false);
    assert.ok(r.errors.length > 0 && !existsSync(join(s.run, 'interface.html')));
  });
});
