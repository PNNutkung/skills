// E2E: workflow.mjs board renders <run>/board.json into board.md and board.html (concept, mermaid diagram, variants with a picker
// under the board question id) by code, no subagent (ADR 0025 A14). WORKFLOW_BOARD_HTML_ENABLED=false keeps today's subagent page.
// flags: defaults (the board flag is the one under test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardPage } from './workflow.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'workflow.mjs');
const BOARD = {
  slug: 'csv', question: 'Q7', concept: 'Export a report as CSV from sales and stock',
  diagram: 'flowchart LR\n  button --> stream --> file',
  variants: [
    { id: 'A', title: 'stream from the API', pros: ['no memory spike'], cons: ['needs a new endpoint'] },
    { id: 'B', title: 'build in the browser', pros: ['no backend change'], cons: ['slow over 10k rows <b>'] }],
  recommended: 'A',
};

function setup(board = BOARD, cliPath = CLI) {
  const base = mkdtempSync(join(tmpdir(), 'dw-board-'));
  const repo = join(base, 'repo');
  mkdirSync(repo);
  execFileSync('git', ['init', '-q', '-b', 'feat/board'], { cwd: repo });
  // English pages unless a test drops REVIEW_PAGE_LANGUAGE (undefined: the default th) or sets it
  const env = { PATH: process.env.PATH, HOME: base, XDG_CACHE_HOME: join(base, 'cache'), REVIEW_PAGE_LANGUAGE: 'en' };
  const cli = (args, extra = {}) => {
    const all = Object.fromEntries(Object.entries({ ...env, ...extra }).filter(([, v]) => v !== undefined));
    const r = spawnSync(process.execPath, [cliPath, ...args], { cwd: repo, env: all, encoding: 'utf8' });
    return { code: r.status, out: JSON.parse(r.stdout || 'null'), err: r.stderr };
  };
  const run = cli(['open', '--slug', 'csv']).out.run;
  if (board) writeFileSync(join(run, 'board.json'), JSON.stringify(board));
  return { run, cli };
}

describe('concept board page', () => {
  // Board / happy
  it('should write board.html with the concept, the diagram and a picker over the variants when board.json is valid', () => {
    const { run, cli } = setup();
    const r = cli(['board']);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.ok, true);
    assert.equal(r.out.page, join(run, 'board.html'));
    const html = readFileSync(r.out.page, 'utf8');
    assert.ok(html.includes('Export a report as CSV from sales and stock'));
    assert.ok(html.includes('<pre class="mermaid">flowchart LR\n  button --&gt; stream --&gt; file</pre>'));
    assert.ok(html.includes('<input type="radio" name="Q7" value="A" checked>'));
    assert.ok(html.includes('<li class="con">slow over 10k rows &lt;b&gt;</li>'));
    assert.ok(readFileSync(join(run, 'board.md'), 'utf8').includes('## Q7'));
  });

  // Board / fail
  it('should refuse and write no page when board.json does not pass its check', () => {
    const { run, cli } = setup({ ...BOARD, variants: [BOARD.variants[0]] });
    const r = cli(['board']);
    assert.deepEqual([r.code, r.out.ok], [1, false]);
    assert.match(r.out.errors.join('\n'), /at least 2 variants/);
    assert.ok(!readdirSync(run).some(f => f.endsWith('.html')));
  });

  // Board / edge
  it('should refuse when board.json is missing', () => {
    const { cli } = setup(null);
    const r = cli(['board']);
    assert.deepEqual([r.code, r.out.ok], [1, false]);
    assert.match(r.out.errors.join('\n'), /board\.json is missing/);
  });

  // Board / edge
  it('should refuse with the parse error when board.json is not JSON', () => {
    const { run, cli } = setup(null);
    writeFileSync(join(run, 'board.json'), '{ not json');
    const r = cli(['board']);
    assert.deepEqual([r.code, r.out.ok], [1, false]);
    assert.match(r.out.errors.join('\n'), /^board\.json: /);
  });

  // Fail / fail
  it('should hand the page to the subagent with a warning when the page cannot be written', () => {
    const { run, cli } = setup();
    mkdirSync(join(run, 'board.html'));
    mkdirSync(join(run, 'board.html', 'block'));
    const r = cli(['board']);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual([r.out.ok, r.out.page, r.out.subagent], [false, null, true]);
    assert.match(r.out.pageWarning, /cannot render/);
  });

  // Lang / fail
  it('should write no page and ask for the thai copy again with exit 3 when the board changed after it was translated', () => {
    const { run, cli } = setup();
    const th = { REVIEW_PAGE_LANGUAGE: undefined };
    cli(['board'], th);
    writeFileSync(join(run, 'board.th.md'), '# บอร์ด\n');
    assert.match(readFileSync(cli(['board'], th).out.page, 'utf8'), /บอร์ด/);
    writeFileSync(join(run, 'board.json'), JSON.stringify({ ...BOARD, concept: 'Export a report as CSV or XLSX' }));
    const r = cli(['board'], th);
    assert.equal(r.code, 3, r.err);
    assert.deepEqual([r.out.ok, r.out.page, r.out.translate, r.out.subagent], [true, undefined, join(run, 'board.th.md'), undefined]);
    assert.match(r.out.pageWarning, /board\.th\.md is older than board\.md: write it again in th/);
    assert.ok(!existsSync(join(run, 'board.html')));
  });

  // Alone / fail
  // allow: Blank Imports
  it('should hand the page to the subagent with a warning when the skill is installed without the review-page skill', () => {
    const alone = mkdtempSync(join(tmpdir(), 'dw-alone-'));
    cpSync(join(dirname(CLI), '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    const { cli } = setup(BOARD, join(alone, 'skills', 'dev-workflow', 'workflow.mjs'));
    const r = cli(['board']);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.out, { ok: true, page: null, subagent: true, pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' });
  });

  // Flags / fail
  it('should hand the page to the subagent and write nothing when WORKFLOW_BOARD_HTML_ENABLED is false', () => {
    const { run, cli } = setup();
    const r = cli(['board'], { WORKFLOW_BOARD_HTML_ENABLED: 'false' });
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.out, { ok: true, page: null, subagent: true });
    assert.ok(!readdirSync(run).some(f => f.startsWith('board.') && f !== 'board.json'));
  });

  // Flags / edge
  it('should exit 2 when WORKFLOW_BOARD_HTML_ENABLED has a bad value', () => {
    const { cli } = setup();
    const r = cli(['board'], { WORKFLOW_BOARD_HTML_ENABLED: 'y' });
    assert.equal(r.code, 2);
    assert.match(JSON.stringify(r.out), /WORKFLOW_BOARD_HTML_ENABLED=y is not valid/);
  });
  // AllSkills / happy
  it('should exit 3 naming board.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset', () => {
    const { run, cli } = setup();
    const th = { REVIEW_PAGE_LANGUAGE: undefined };
    const first = cli(['board'], th);
    assert.equal(first.code, 3, first.err);
    assert.deepEqual([first.out.page, first.out.translate], [undefined, join(run, 'board.th.md')]);
    writeFileSync(join(run, 'board.th.md'), readFileSync(join(run, 'board.md'), 'utf8').replace('Export a report as CSV', 'ส่งออกรายงานเป็น CSV'));
    const r = cli(['board'], th);
    assert.equal(r.code, 0, r.err);
    assert.equal(r.out.pageWarning, undefined);
    const html = readFileSync(r.out.page, 'utf8');
    assert.match(html, /<html lang="th"/);
    assert.ok(html.includes('แนะนำ'));
  });

  // BadValue / fail
  it('should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const { run, cli } = setup();
    const r = cli(['board'], { REVIEW_PAGE_LANGUAGE: 'TH' });
    assert.equal(r.code, 2);
    assert.match(JSON.stringify(r.out), /REVIEW_PAGE_LANGUAGE=\\"TH\\" is not valid/);
    assert.ok(!readdirSync(run).includes('board.html'));
    assert.equal(cli(['board'], { REVIEW_PAGE_LANGUAGE: 'TH', WORKFLOW_BOARD_HTML_ENABLED: 'false' }).code, 0, 'no page, so the language is not read');
  });
});

describe('boardPage', () => {
  // Imports / fail
  it('should hand the page to the subagent with a warning and write no board.md when the review-page module is missing', () => {
    const run = mkdtempSync(join(tmpdir(), 'dw-rp-'));
    writeFileSync(join(run, 'board.json'), JSON.stringify(BOARD));
    assert.deepEqual(boardPage(run, { boardHtml: true }, null),
      { code: 0, out: { ok: true, page: null, subagent: true, pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' } });
    assert.ok(!existsSync(join(run, 'board.md')));
  });

  // Imports / edge
  it('should title the page without a slug and pass the language when the board has no slug', () => {
    const run = mkdtempSync(join(tmpdir(), 'dw-rp-'));
    const noSlug = { ...BOARD };
    delete noSlug.slug;
    writeFileSync(join(run, 'board.json'), JSON.stringify(noSlug));
    const calls = [];
    const rp = { writePage: (md, opts) => { calls.push([md, opts.title, opts.lang]); return { page: join(run, 'board.html') }; } };
    assert.deepEqual(boardPage(run, { boardHtml: true, pageLang: 'en' }, rp), { code: 0, out: { ok: true, page: join(run, 'board.html') } });
    assert.deepEqual(calls, [[join(run, 'board.md'), 'Concept board:', 'en']]);
  });
});
