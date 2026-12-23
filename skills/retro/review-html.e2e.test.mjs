// E2E: retro check writes report.html with an answer picker over the proposals (ADR 0025); its Copy line is the "P1 A, P2 B" form
// that applied-check reads. RETRO_REVIEW_HTML_ENABLED=false writes no page; a bad value stops the command.
// flags: defaults (every RETRO_* flag is dropped; the page flag is the one under test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseApprovals } from './approvals.mjs';
import { optionalModule } from './retro.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

const TH = { findings: [{ id: 'F1', title: 'มีการใช้ as cast' }], proposals: [
  { id: 'P1', text: 'เพิ่มกฎ ratchet', reason: 'script จับได้', labels: { A: 'เพิ่มกฎ', B: 'ไม่ทำอะไร' } }, { id: 'P2', text: 'บรรทัดใน standards' }] };

function setup(cli = join(HERE, 'retro.mjs')) {
  const repo = mkdtempSync(join(tmpdir(), 'retro-html-repo-'));
  const home = mkdtempSync(join(tmpdir(), 'retro-html-home-'));
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('RETRO_'))), CI: '', CLAUDE_CONFIG_DIR: home,
    GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t', REVIEW_PAGE_LANGUAGE: 'en' }; // English pages unless a test drops (undefined) or sets the language
  const g = (...a) => execFileSync('git', ['-C', repo, ...a], { env, encoding: 'utf8' });
  g('init', '-q', '-b', 'main');
  mkdirSync(join(repo, 'src'));
  writeFileSync(join(repo, 'src', 'a.ts'), 'export const a = 1;\n');
  g('add', '.'); g('commit', '-qm', 'init');
  const base = g('rev-parse', 'HEAD').trim();
  g('checkout', '-qb', 'feat');
  writeFileSync(join(repo, 'src', 'a.ts'), 'export const a = x as Foo;\n');
  g('add', '.'); g('commit', '-qm', 'feat: cast');
  const node = (args, extra = {}) => {
    const r = spawnSync(process.execPath, [cli, ...args], { cwd: repo, env: Object.fromEntries(Object.entries({ ...env, ...extra }).filter(([, v]) => v !== undefined)), encoding: 'utf8' });
    return { code: r.status, out: JSON.parse(r.stdout || 'null'), err: r.stderr };
  };
  const run = node(['collect', '--base', base, '--lang', 'en']).out.run;
  writeFileSync(join(run, 'findings.json'), JSON.stringify([{ id: 'F1', title: 'an as cast', category: 'coding-standards', evidence: [{ kind: 'file', ref: 'src/a.ts:1', quote: 'x as Foo' }] }]));
  writeFileSync(join(run, 'proposals.json'), JSON.stringify([
    { id: 'P1', finding: 'F1', text: 'ratchet retro:ts-as-cast', files: ['.ratchet.json'], reason: 'a script catches it', labels: { A: 'add the rule', B: 'do nothing' } },
    { id: 'P2', finding: 'F1', text: 'a standards line', files: ['CODING_STANDARDS.md'], options: { A: 'skip', B: 'apply', C: 'skip' } },
  ]));
  return { run, node };
}

describe('retro review page', () => {
  // RetroPick / happy
  it('should write report.html with a picker per proposal when check passes', () => {
    const { run, node } = setup();
    const r = node(['check', '--run', run]);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.page, join(run, 'report.html'));
    const html = readFileSync(r.out.page, 'utf8');
    assert.ok(html.includes('<input type="radio" name="P1" value="A" checked>'));
    assert.ok(html.includes('<input type="radio" name="P2" value="B" checked>'), 'the apply option of P2 is B');
    assert.ok(html.includes('<input type="radio" name="P2" value="C">'));
    for (const once of ['ratchet retro:ts-as-cast', 'a standards line']) assert.equal(html.split(once).length - 1, 1, `${once} is on the page once`);
    // Lang / edge: an English retro gets an English page
    assert.ok(html.includes('<html lang="en" '));
  });

  // Alone / fail
  // allow: Blank Imports
  it('should warn and write no page when the skill is installed without the review-page skill', () => {
    const alone = mkdtempSync(join(tmpdir(), 'retro-alone-'));
    cpSync(join(HERE, '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    const { run, node } = setup(join(alone, 'skills', 'retro', 'retro.mjs'));
    const r = node(['check', '--run', run]);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.pageWarning, 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page');
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
  });

  // RetroPick / happy
  it('should approve the picked proposals when the copied line is saved as the answer', () => {
    const proposals = [{ id: 'P1' }, { id: 'P2', options: { A: 'skip', B: 'apply' } }];
    assert.deepEqual([...parseApprovals('P1 A, P2 B: keep it short', proposals)], [['P1', true], ['P2', true]]);
  });

  // Flags / fail
  it('should write no page and add no field when RETRO_REVIEW_HTML_ENABLED is false', () => {
    const { run, node } = setup();
    const r = node(['check', '--run', run], { RETRO_REVIEW_HTML_ENABLED: 'false' });
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.page, undefined);
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
  });

  // Flags / edge
  it('should stop with exit 2 when RETRO_REVIEW_HTML_ENABLED has a bad value', () => {
    const { run, node } = setup();
    const r = node(['check', '--run', run], { RETRO_REVIEW_HTML_ENABLED: 'yes' });
    assert.equal(r.code, 2);
    assert.match(r.err, /RETRO_REVIEW_HTML_ENABLED=yes is not valid/);
  });

  // AllSkills / happy
  it('should exit 3 naming report.th.json with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset', () => {
    const { run, node } = setup();
    const th = { REVIEW_PAGE_LANGUAGE: undefined };
    const first = node(['check', '--run', run], th);
    assert.equal(first.code, 3, first.err);
    assert.deepEqual([first.out.ok, first.out.page, first.out.translate], [true, undefined, join(run, 'report.th.json')]);
    assert.deepEqual(JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')), { findings: [{ id: 'F1', title: 'an as cast' }], proposals: [
      { id: 'P1', text: 'ratchet retro:ts-as-cast', reason: 'a script catches it', labels: { A: 'add the rule', B: 'do nothing' } }, { id: 'P2', text: 'a standards line' }] });
    writeFileSync(join(run, 'report.th.json'), JSON.stringify(TH));
    const r = node(['check', '--run', run], th);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.pageWarning, undefined, r.err);
    const html = readFileSync(r.out.page, 'utf8');
    assert.match(html, /<html lang="th"/);
    // the reader sees each proposal once, in Thai, and no English sentence of the agent
    for (const once of ['เพิ่มกฎ ratchet', 'บรรทัดใน standards', 'apply (ทำ): เพิ่มกฎ', 'skip (ข้าม): ไม่ทำอะไร', 'script จับได้']) assert.equal(html.split(once).length - 1, 1, once);
    assert.ok(html.includes('มีการใช้ as cast') && html.includes('x as Foo'), 'the finding is translated, its evidence is not');
    assert.ok(!/an as cast|ratchet retro:ts-as-cast|a standards line|a script catches it|add the rule|do nothing/.test(html));
    assert.ok(readFileSync(join(run, 'report.md'), 'utf8').includes('P1 (F1): ratchet retro:ts-as-cast'), 'report.md still lists the proposals');
  });

  // RetroPick / fail
  it('should refuse the copy, name each difference and write no page when its texts do not match report.json', () => {
    const { run, node } = setup();
    const th = { REVIEW_PAGE_LANGUAGE: undefined }, [P1, P2] = TH.proposals;
    for (const [copy, errors] of [
      [{ ...TH, proposals: [P1] }, ['P2 is missing', 'P2 text is missing']],
      [{ ...TH, proposals: [{ ...P1, labels: { A: 'เพิ่มกฎ', C: 'อื่น' } }, P2] }, ['P1 labels B is missing', 'P1 labels C is not in report.json']],
      [{ ...TH, findings: [{ id: 'F1', title: ' ' }] }, ['F1 title must be text']],
      [{ ...TH, proposals: [{ ...P1, labels: null }, P2] }, ['P1 labels A is missing', 'P1 labels B is missing', 'P1 labels is not in report.json']],
    ]) {
      writeFileSync(join(run, 'report.th.json'), JSON.stringify(copy));
      const r = node(['check', '--run', run], th);
      assert.deepEqual([r.code, r.out.ok, r.out.errors], [1, false, errors.map(e => `the report copy: ${e}`)]);
    }
    writeFileSync(join(run, 'report.th.json'), '{ not json');
    assert.match(node(['check', '--run', run], th).out.errors[0], /^the report copy: .*JSON/);
    assert.ok(!existsSync(join(run, 'report.html')));
  });

  // RetroPick / fail
  it('should leave no page to answer when a later check refuses a proposal', () => {
    const { run, node } = setup();
    assert.ok(existsSync(node(['check', '--run', run]).out.page));
    writeFileSync(join(run, 'proposals.json'), JSON.stringify([{ id: 'P1', finding: 'F9', text: 't', files: ['a'] }]));
    const r = node(['check', '--run', run]);
    assert.deepEqual([r.code, r.out.errors, r.out.page], [1, ['P1: finding F9 does not exist'], undefined]);
    assert.ok(!existsSync(join(run, 'report.html')));
  });

  // BadValue / fail
  it('should stop with exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const { run, node } = setup();
    const r = node(['check', '--run', run], { REVIEW_PAGE_LANGUAGE: '' });
    assert.equal(r.code, 2);
    assert.match(JSON.stringify(r.out) + r.err, /REVIEW_PAGE_LANGUAGE=\\"\\" is not valid/);
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
  });
});

describe('optionalModule', () => {
  // Imports / edge
  it('should give the review-page module when it is installed and null when the module is not there', async () => {
    assert.equal(typeof (await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href)).writePage, 'function');
    assert.equal(await optionalModule(new URL('./no-such-module.mjs', import.meta.url).href), null);
  });
});
