// E2E: the review pages of a DoD session (ADR 0025) through the real CLI on a throwaway git repo.
// questions -> questions.html with a picker; check -> <slug>.html next to the run's DoD; adr -> <NNNN-slug>.html in the run folder,
// never in the repo; DOD_REVIEW_HTML_ENABLED=false writes no page and adds no field; a bad value stops the command.
// flags: defaults (the page flag is the one under test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { optionalModule } from './dod.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'dod.mjs');
const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'dod-html-')));
const repo = join(tmp, 'repo');
mkdirSync(repo);
const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a], { encoding: 'utf8' });
writeFileSync(join(repo, 'a.js'), 'export const a = 1;\n');
git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');

const base = { ...process.env, DOD_MARKER_DIR: join(tmp, 'm'), DOD_RUN_BASE: join(tmp, 'r'), DOD_CONFIG_DIR: join(tmp, 'c'), DOD_GUARD_ENABLED: 'false', DOD_ADR_PRECOMMIT_HOOK_ENABLED: 'false' };
delete base.DOD_REVIEW_HTML_ENABLED;
base.REVIEW_PAGE_LANGUAGE = 'en'; // the page tests read the English page; the language tests drop it (undefined) or set it
const envOf = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const cliAt = (path, session, extra, ...args) => {
  const r = spawnSync(process.execPath, [path, ...args], { cwd: repo, env: envOf({ ...base, CLAUDE_CODE_SESSION_ID: session, ...extra }), encoding: 'utf8' });
  return { code: r.status, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
};
const cli = (session, extra, ...args) => cliAt(CLI, session, extra, ...args);

const Q = n => `${n === 1 ? 'brief: what the work is\n\n' : ''}Q${n}: question ${n}?\nmatters: scope\nsource: chat\ncontext: seen at a.js:1\n(A) yes\n  + a\n  - b\n(B) no\n  + c\n  - d\ndoing: d\nwhy: w\ngain: g\nrecommended: B, r\ntime: t\n\n`;
const u = (ref, question) => ({ kind: 'user', ref, quote: 'B', question });
const DOD = slug => ({
  slug, ticket: { system: 'chat', ref: 'chat' }, touches: ['a.js'],
  items: [{ id: 'AC1', text: 'it works', source: u('A1', 'Q1 question 1? (B) no') }],
  why: { text: 'it is slow', source: u('A1', 'Q1 question 1? (B) no') },
  outcomes: [{ id: 'O1', metric: 'pages', baseline: '0', target: '1', provenBy: ['AC1'], source: u('A1', 'Q1 question 1? (B) no') }],
  costOfInaction: { text: 'slow reviews', source: u('A1', 'Q1 question 1? (B) no') },
  required: Object.fromEntries(['featureFlag', 'backwardCompat', 'nonGoals', 'verifyEnv', 'testTiers'].map(k => [k, { value: k === 'nonGoals' || k === 'testTiers' ? ['x'] : 'x', source: u('A1', 'Q1 question 1? (B) no') }])),
  unconfirmed: [],
});
function session(name, extra = {}) {
  const run = cli(name, extra, 'open', '--repo', repo, '--slug', name).json.run;
  writeFileSync(join(run, 'questions.md'), Q(1) + Q(2));
  writeFileSync(join(run, 'answers.md'), 'A1: B\ntime: t\n\nA2: B\ntime: t\n');
  writeFileSync(join(run, 'ticket.md'), 'chat\n');
  writeFileSync(join(run, 'dod.json'), JSON.stringify(DOD(name)));
  return run;
}

describe('dod review pages', () => {
  // Picker / happy
  it('should write questions.html with a picker that preselects the recommended answers when questions pass', () => {
    const run = session('pages-q');
    writeFileSync(join(run, 'answers.md'), 'A1: B: my note\ntime: t\n');
    const r = cli('pages-q', {}, 'questions');
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, join(run, 'questions.html'));
    const html = readFileSync(r.json.page, 'utf8');
    assert.ok(html.includes('<input type="radio" name="Q2" value="B" checked>'));
    // the answered question is folded with its answer, and Copy takes only the new one
    assert.match(html, /<details class="item done" data-done="Q1">[^]*<p class="said">my note<\/p>/);
    assert.ok(html.includes('data-item="Q2"') && !html.includes('data-item="Q1"'));
    assert.deepEqual([r.json.round, r.json.answered, r.json.open], [2, ['Q1'], ['Q2']]);
    cli('pages-q', {}, 'close');
  });

  // Lang / happy
  it('should render the thai copy of the questions when questions.th.md is in the run folder', () => {
    const run = session('pages-th');
    writeFileSync(join(run, 'answers.md'), '');
    writeFileSync(join(run, 'questions.th.md'), Q(1).replace('question 1?', 'คำถามที่ 1?') + Q(2));
    const html = readFileSync(cli('pages-th', { REVIEW_PAGE_LANGUAGE: undefined }, 'questions').json.page, 'utf8');
    assert.ok(html.includes('คำถามที่ 1?') && html.includes('แนะนำ'));
    cli('pages-th', {}, 'close');
  });

  // Pages / happy
  it('should write the confirm page next to the dod and the adr page in the run folder when check and adr pass', () => {
    const run = session('pages-c');
    const check = cli('pages-c', {}, 'check', '--dod', join(run, 'dod.json'));
    assert.equal(check.code, 0, check.err);
    assert.equal(check.json.page, join(run, 'pages-c.html'));
    assert.ok(readFileSync(check.json.page, 'utf8').includes('it works'));
    const adr = cli('pages-c', {}, 'adr', '--dod', join(run, 'dod.json'));
    assert.equal(adr.code, 0, adr.err + JSON.stringify(adr.json));
    // the ADR page stays in the run folder (NoGit)
    assert.equal(dirname(adr.json.page), run);
    assert.ok(readFileSync(adr.json.page, 'utf8').includes('<h2 id="definition-of-done">'));
    assert.ok(!git('status', '--porcelain', '--untracked-files=all').includes('.html'));
    cli('pages-c', {}, 'close');
  });

  // Flags / fail
  it('should write no page and add no field when DOD_REVIEW_HTML_ENABLED is false', () => {
    const run = session('pages-off');
    const off = { DOD_REVIEW_HTML_ENABLED: 'false' };
    const q = cli('pages-off', off, 'questions');
    assert.deepEqual(q.json, { ok: true, questions: join(run, 'questions.md') });
    const c = cli('pages-off', off, 'check', '--dod', join(run, 'dod.json'));
    assert.equal(c.json.page, undefined);
    assert.equal(readFileSync(join(run, 'questions.md'), 'utf8'), Q(1) + Q(2));
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
    cli('pages-off', {}, 'close');
  });

  // NeedSkill / fail
  it('should stop questions with the install line and keep check working when the review-page skill is not installed', () => {
    const alone = mkdtempSync(join(tmpdir(), 'dod-alone-'));
    cpSync(join(dirname(CLI), '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    const run = session('pages-alone'), at = join(alone, 'skills', 'definition-of-done', 'dod.mjs');
    const r = cliAt(at, 'pages-alone', {}, 'questions');
    assert.deepEqual([r.code, r.json], [1, { ok: false, errors: ['questions needs the review-page skill: npx skills add PNNutkung/skills --skill review-page'] }]);
    const check = cliAt(at, 'pages-alone', {}, 'check', '--dod', join(run, 'dod.json'));
    assert.deepEqual([check.code, check.json.ok, check.json.pageWarning], [0, true, 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page']);
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
    cli('pages-alone', {}, 'close');
  });

  // The skills CLI copies only the named skill folders; review-page next to definition-of-done is enough.
  // NpxAlone / happy
  it('should write the questions page when only definition-of-done and review-page are installed', () => {
    const alone = join(mkdtempSync(join(tmpdir(), 'dod-npx-')), 'skills');
    for (const name of ['definition-of-done', 'review-page']) cpSync(join(dirname(CLI), '..', name), join(alone, name), { recursive: true });
    const run = session('pages-npx');
    const r = cliAt(join(alone, 'definition-of-done', 'dod.mjs'), 'pages-npx', {}, 'questions');
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.pageWarning, undefined);
    assert.equal(r.json.page, join(run, 'questions.html'));
    assert.match(readFileSync(r.json.page, 'utf8'), /Q1/);
    cli('pages-npx', {}, 'close');
  });

  // Compat / happy
  it('should write the same Markdown bytes when DOD_REVIEW_HTML_ENABLED is true or false', () => {
    const md = {};
    for (const [name, value] of [['compat-on', 'true'], ['compat-off', 'false']]) {
      const run = session(name), env = { DOD_REVIEW_HTML_ENABLED: value };
      assert.equal(cli(name, env, 'questions').code, 0);
      const check = cli(name, env, 'check', '--dod', join(run, 'dod.json'));
      assert.equal(check.code, 0, check.err);
      md[value] = [readFileSync(join(run, 'questions.md')), readFileSync(check.json.markdown, 'utf8').replace(name, 'SLUG')];
      assert.equal(readdirSync(run).some(f => f.endsWith('.html')), value === 'true');
      cli(name, {}, 'close');
    }
    assert.ok(md.true[0].equals(md.false[0]), 'questions.md');
    assert.equal(md.true[1], md.false[1]);
  });

  // AllSkills / happy
  it('should write no page, name the thai copy to write and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no copy', () => {
    const run = session('pages-lang-fb');
    const r = cli('pages-lang-fb', { REVIEW_PAGE_LANGUAGE: undefined }, 'questions');
    assert.equal(r.code, 3, r.err);
    assert.equal(r.json.ok, true);
    assert.equal(r.json.translate, join(run, 'questions.th.md'));
    assert.equal(r.json.page, undefined);
    assert.ok(!existsSync(join(run, 'questions.html')));
    writeFileSync(join(run, 'questions.th.md'), Q(1).replace('question 1?', 'คำถามที่ 1?') + Q(2));
    const again = cli('pages-lang-fb', { REVIEW_PAGE_LANGUAGE: undefined }, 'questions');
    assert.equal(again.code, 0, again.err);
    assert.match(readFileSync(again.json.page, 'utf8'), /<html lang="th"[\s\S]*คำถามที่ 1\?/);
    cli('pages-lang-fb', {}, 'close');
  });

  // AllSkills / happy
  it('should render english with no warning when REVIEW_PAGE_LANGUAGE is en even with a thai copy', () => {
    const run = session('pages-lang-en');
    writeFileSync(join(run, 'questions.th.md'), Q(1).replace('question 1?', 'คำถามที่ 1?') + Q(2));
    const r = cli('pages-lang-en', { REVIEW_PAGE_LANGUAGE: 'en' }, 'questions');
    assert.equal(r.json.pageWarning, undefined);
    assert.ok(!readFileSync(r.json.page, 'utf8').includes('คำถามที่ 1?'));
    cli('pages-lang-en', {}, 'close');
  });

  // BadValue / fail
  it('should stop with exit 2, name the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const run = session('pages-lang-bad');
    const r = cli('pages-lang-bad', { REVIEW_PAGE_LANGUAGE: 'thai' }, 'questions');
    assert.equal(r.code, 2);
    assert.match(r.err, /REVIEW_PAGE_LANGUAGE="thai" is not valid: set REVIEW_PAGE_LANGUAGE to a language code such as th or en/);
    assert.ok(!existsSync(join(run, 'questions.html')));
    assert.equal(cli('pages-lang-bad', { REVIEW_PAGE_LANGUAGE: 'thai', DOD_REVIEW_HTML_ENABLED: 'false' }, 'questions').code, 0, 'no page, so the language is not read');
    cli('pages-lang-bad', {}, 'close');
  });

  // Flags / edge
  it('should stop with exit 2 and name the fix when DOD_REVIEW_HTML_ENABLED has a bad value', () => {
    session('pages-bad');
    const r = cli('pages-bad', { DOD_REVIEW_HTML_ENABLED: '1' }, 'questions');
    assert.equal(r.code, 2);
    assert.match(r.err, /DOD_REVIEW_HTML_ENABLED=1 is not valid: use true or false/);
    cli('pages-bad', {}, 'close');
    assert.ok(existsSync(repo));
  });
});

describe('optionalModule', () => {
  // Imports / edge
  it('should give the review-page module when it is installed and null when the module is not there', async () => {
    assert.equal(typeof (await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href)).writePage, 'function');
    assert.equal(await optionalModule(new URL('./no-such-module.mjs', import.meta.url).href), null);
  });
});
