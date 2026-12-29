// Kigou lines on the branch-summary page and the layout warnings of build-report.mjs (docs/adr/0037-kigou-style.md, Pages and Tools).
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildReport, denseWarnings, optionalModule } from './build-report.mjs';

// Loaded as the tool loads it: ticket-writer is an optional neighbor, never a static import.
const { BLOCK_WORDS_MAX: MAX } = await optionalModule(new URL('../ticket-writer/layout.mjs', import.meta.url).href);

const HERE = fileURLToPath(new URL('.', import.meta.url));
const TEMPLATE = readFileSync(join(HERE, 'report-template.html'), 'utf8');
const J = '\u3000';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const row = (level, sign, html) => `<p class="k${level}"><span>${sign}</span><span>${html}</span></p>`;
const rows = (...list) => `<div class="kigou">${list.map(r => row(...r)).join('')}</div>`;
/** Blank space between two blocks does not matter. */
const tight = html => html.replace(/>\s+</g, '><').trim();

/** Runs the page's one inline script with stand-ins for the DOM, marked, DOMPurify and mermaid; keeps what it gives to marked and DOMPurify. */
function page() {
  const html = buildReport('# T\n', TEMPLATE);
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
  const el = () => ({ dataset: {}, textContent: '', setAttribute() {}, removeAttribute() {}, addEventListener() {}, appendChild() {} });
  const byId = { 'md-source': { textContent: '"# T"' }, rendered: el(), 'theme-btn': el(), 'copy-btn': el() };
  const seen = { options: {} };
  const ctx = {
    document: { documentElement: el(), getElementById: id => byId[id], querySelectorAll: () => [] },
    marked: { use(o) { Object.assign(seen.options, o); }, parse: s => `parsed:${s}`,
      // A row is read by its own lexer: this one knows text and [label][ref] links only.
      Lexer: class { tokens = { links: {} }; inlineTokens(text) { return { text, links: this.tokens.links }; } },
      Parser: { parseInline: ({ text, links }) => esc(text).replace(/\[([^\]]*)\]\[(\w+)\]/g, (all, label, ref) => (links[ref] ? `<a href="${links[ref].href}">${label}</a>` : all)) },
    },
    DOMPurify: { addHook() {}, sanitize(dirty, config) { Object.assign(seen, { dirty, config }); return {}; } },
    mermaid: { initialize() {}, run() {} },
    navigator: {}, setTimeout,
  };
  new Function(...Object.keys(ctx), script)(...Object.values(ctx));
  return seen;
}
// The Kill tags below: these tests run the script inside report-template.html, which the mutation gate does not change,
// or a flag error that comes from flags.mjs.
const token = text => ({ type: 'paragraph', raw: text, text, tokens: [{ type: 'text', raw: text, text }] });
/** What the page's renderer returns for paragraph p, after marked walked the tokens in `walked` (a parent before its children). */
function rendered(p, walked = [p], links = {}) {
  const { options } = page();
  assert.equal(typeof options.renderer?.paragraph, 'function', 'the page gives marked a paragraph renderer');
  assert.equal(typeof options.walkTokens, 'function', 'the page gives marked a walkTokens function');
  const walk = t => { options.walkTokens(t); for (const child of t.tokens ?? []) walk(child); };
  const all = Object.assign([...walked], { links });
  assert.equal(options.hooks.processAllTokens(all), all);
  walked.forEach(walk);
  return options.renderer.paragraph.call({ parser: { parseInline: tokens => tokens.map(t => esc(t.text)).join('') } }, p);
}
const defaultParagraph = text => `<p>${esc(text)}</p>\n`;
/** One top-level paragraph as marked shows it: the page's renderer, or marked's own when that returns false. */
function paragraph(text) {
  const out = rendered(token(text));
  return out === false ? defaultParagraph(text) : out;
}

describe('showing Kigou lines on the report page', () => {
  // allow: Kill Report
  // Report / happy
  it('should give each line its own row with its indent when the lines start with a symbol', () => {
    assert.equal(tight(paragraph(`■ Problem\n${J}◆ Two times.\n${J}${J}→ In English.\n① Open it.\n⑳ Done.`)),
      rows([0, '■', 'Problem'], [1, '◆', 'Two times.'], [2, '→', 'In English.'], [0, '①', 'Open it.'], [0, '⑳', 'Done.']));
  });

  // allow: Kill Report
  // Report / happy
  it('should join a line to the row above when it has no symbol', () => {
    assert.equal(tight(paragraph('◆ one  \n  two\n□ three  \n◇ four\n※ five')), rows([0, '◆', 'one two'], [0, '□', 'three'], [0, '◇', 'four'], [0, '※', 'five']));
  });

  // allow: Kill Report
  // Report / edge
  it('should read the level from the full-width spaces only when other blanks are around the symbol', () => {
    assert.equal(tight(paragraph(`  \t◆a\n ${J} →\t b\n${J.repeat(6)}※${J}c`)), rows([0, '◆', 'a'], [1, '→', 'b'], [4, '※', 'c']));
  });

  // allow: Kill Report
  // Report / edge
  it('should keep the plain line as a paragraph when it comes before the first Kigou line', () => {
    assert.equal(tight(paragraph('Intro\n◆ one')), `<p>Intro</p>${rows([0, '◆', 'one'])}`);
  });

  // allow: Kill Report
  // Report / edge
  it('should show rows when the paragraph is in a quote', () => {
    const p = token('◆ one');
    assert.equal(tight(String(rendered(p, [{ type: 'blockquote', tokens: [p] }]))), rows([0, '◆', 'one']));
  });

  // allow: Kill Report
  // Report / fail
  it('should show HTML as text when it is in a row, a joined line or the line before', () => {
    assert.equal(tight(paragraph('<b>i\n◆ <img src=x onerror=alert(1)>\n<script>')),
      `<p>&lt;b&gt;i</p>${rows([0, '◆', '&lt;img src=x onerror=alert(1)&gt; &lt;script&gt;'])}`);
  });

  // allow: Kill Report
  // Report / edge
  it('should clean the result with the row markup allowed when the page is drawn', () => {
    const { dirty, config } = page();
    assert.equal(dirty, 'parsed:# T');
    for (const tag of ['div', 'p', 'span']) assert.ok(config.ALLOWED_TAGS.includes(tag), tag);
    assert.ok(config.ALLOWED_ATTR.includes('class'));
    assert.ok(!config.ALLOWED_ATTR.includes('style'));
  });

  // allow: Kill Report
  // Report / happy
  it('should have a two-column style for a row when the page is built', () => {
    assert.match(buildReport('# T\n\n◆ a', TEMPLATE), /\.kigou[^{}]*\{[^}]*grid-template-columns/);
  });
});

describe('links and code spans around the rows of the report page', () => {
  // allow: Kill Report
  // Report / edge
  it('should keep a reference link when its definition stands anywhere in the report', () => {
    const p = token('◆ see [the doc][d] and [none][x]');
    const links = { d: { href: 'https://e.test/', title: '' } }; // marked keeps the definitions on the token list
    assert.equal(tight(String(rendered(p, [p], links))), rows([0, '◆', 'see <a href="https://e.test/">the doc</a> and [none][x]']));
  });

  // allow: Kill Same
  // Same / edge
  it('should leave the paragraph to marked when the symbol is inside a code span that wraps', () => {
    assert.equal(paragraph('a `x\n◆ y` b'), defaultParagraph('a `x\n◆ y` b'));
    assert.equal(tight(paragraph('a ` b\n◆ y')), '<p>a ` b</p>' + rows([0, '◆', 'y']));
    assert.equal(tight(paragraph('a `x\ny` b\n◆ z `c`')), '<p>a `x\ny` b</p>' + rows([0, '◆', 'z `c`']));
    assert.equal(tight(paragraph('a `x\n◆ y` b\n◆ z')), '<p>a `x\n◆ y` b</p>' + rows([0, '◆', 'z']));
  });
});

describe('report text with no Kigou line', () => {
  // allow: Kill Same
  // Same / happy
  it('should give the paragraph of marked when the text has no symbol', () => {
    for (const text of ['one', 'one\ntwo', `one\n${J}two`, 'a <b> & "c"']) assert.equal(paragraph(text), defaultParagraph(text), text);
  });

  // allow: Kill Same
  // Same / edge
  it('should give the paragraph of marked when a symbol is only in the middle of a line or in code', () => {
    for (const text of ['a → b\nc ※ d', '`◆ a`', '**■** a', '- ◆ a']) assert.equal(paragraph(text), defaultParagraph(text), text);
  });

  // allow: Kill Same
  // Same / fail
  it('should give the paragraph of marked when a symbol has no text after it or is not a listed one', () => {
    for (const text of ['◆', 'a\n→', `※ ${J}`, '● a', '㉑ a']) assert.equal(paragraph(text), defaultParagraph(text), JSON.stringify(text));
  });

  // allow: Kill Same
  // Same / edge
  it('should leave the paragraph to marked when it is a direct child of a list item', () => {
    const p = token(`◆ one\n${J}→ two`);
    assert.equal(rendered(p, [{ type: 'list_item', tokens: [p] }]), false);
  });

  // allow: Kill Same
  // Same / fail
  it('should leave the paragraph to marked when the walk never saw its token', () => {
    // For a loose list, marked builds new paragraph tokens from finished HTML; that HTML is not Markdown.
    assert.equal(rendered(token('◆ <strong>one</strong>'), []), false);
    assert.equal(rendered(token('◆ one'), [token('◆ one')]), false, 'an equal token is not the same token');
  });
});

describe('building a report with dense text', () => {
  const CLEAN_ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(REPLY_|BRANCH_SUMMARY_)/.test(k))), REVIEW_PAGE_LANGUAGE: 'en' };
  const words = n => Array.from({ length: n }, () => 'word').join(' ');
  const report = text => `# T\n\n## Why\n\nunknown: no PR body\n\n## Expected outcome\n\nnot measurable: a fixture\n\n## If we do nothing\n\nunknown: ask the author\n\n## How we know\n\n- a test _(source: kigou.test.mjs)_\n\n## Summary\n\n${text}\n\n## Test Coverage\n\nnone\n`;
  const SUMMARY_LINE = report('@@').split('\n').indexOf('@@') + 1;
  let dir;
  before(() => { dir = realpathSync(mkdtempSync(join(tmpdir(), 'bs-kigou-'))); });
  after(() => rmSync(dir, { recursive: true, force: true }));

  function build(name, md, env = {}, cli = join(HERE, 'build-report.mjs')) {
    const mdPath = join(dir, `${name}.md`), htmlPath = join(dir, `${name}.html`);
    writeFileSync(mdPath, md);
    const r = spawnSync(process.execPath, [cli, mdPath, htmlPath], { cwd: dir, env: { ...CLEAN_ENV, ...env }, encoding: 'utf8' });
    return { code: r.status, err: r.stderr, out: r.stdout, mdPath, htmlPath, html: existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : null };
  }

  // WarnReport / happy
  it('should name each dense block on stderr and still build the page when the flag is not set', () => {
    const md = report(`${words(MAX + 24)}\n\n◆ ${words(MAX + 1)}`);
    const r = build('dense', md);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.err.trimEnd().split('\n'), [[SUMMARY_LINE, MAX + 24], [SUMMARY_LINE + 2, MAX + 1]]
      .map(([line, n]) => `build-report: warning: ${r.mdPath}: line ${line}: ${n} words in one block (over ${MAX}): split it, one idea a list item`));
    assert.equal(r.out.trim(), r.htmlPath);
    assert.equal(r.html, buildReport(md, TEMPLATE));
  });

  // WarnReport / edge
  it('should print nothing on stderr when every block is within the limit', () => {
    const r = build('fits', report(words(MAX)));
    assert.deepEqual({ code: r.code, err: r.err }, { code: 0, err: '' });
    assert.ok(r.html);
  });

  // WarnReport / fail
  it('should still refuse the report when a needed section is missing next to a dense block', () => {
    const r = build('missing', report(words(MAX + 1)).replace('## Test Coverage', '## Tests'));
    assert.equal(r.code, 1);
    assert.match(r.err, /is missing ## Test Coverage/);
    assert.equal(r.html, null);
  });

  // allow: Kill WarnReport
  // WarnReport / edge
  it('should build the page with no layout warning when ticket-writer is not installed next to the skill', () => {
    const alone = join(dir, 'alone', 'branch-summary');
    mkdirSync(alone, { recursive: true });
    cpSync(HERE, alone, { recursive: true });
    const r = build('alone-report', report(words(MAX + 1)), {}, join(alone, 'build-report.mjs'));
    assert.equal(r.code, 0, r.err);
    assert.doesNotMatch(r.err, /words in one block/);
    assert.ok(r.html);
  });

  // WarnReport / happy
  it('should name the copy when only the translated text that the page shows is dense', () => {
    const copy = join(dir, 'thai.th.md');
    writeFileSync(copy, report(words(MAX + 1)));
    const later = new Date(Date.now() + 60_000); // the copy must not be older than the report that build() writes now
    utimesSync(copy, later, later);
    const r = build('thai', report('short'), { REVIEW_PAGE_LANGUAGE: 'th' });
    assert.equal(r.code, 0, r.err);
    assert.match(r.err, /^build-report: warning: .*thai\.th\.md: line \d+: .* words in one block/);
    assert.equal(r.err.trimEnd().split('\n').length, 1);
  });

  // WarnReport / edge
  it('should give no warning when the module of ticket-writer was not found', () => {
    assert.deepEqual(denseWarnings(words(MAX + 1), {}, null), []);
    assert.equal(denseWarnings(words(MAX + 1), {}).length, 1);
  });

  // Flag / happy
  it('should print no warning when the Kigou flag is false', () => {
    const r = build('off', report(words(MAX + 1)), { REPLY_STYLE_KIGOU_ENABLED: 'false' });
    assert.deepEqual({ code: r.code, err: r.err }, { code: 0, err: '' });
    assert.ok(r.html);
  });

  // allow: Kill Flag
  // Flag / fail
  it('should exit 2 with the flag, the value and the fix and write no page when the Kigou flag has another value', () => {
    const r = build('bad', report('short'), { REPLY_STYLE_KIGOU_ENABLED: 'maybe' });
    assert.equal(r.code, 2);
    assert.match(r.err, /REPLY_STYLE_KIGOU_ENABLED.*maybe.*true or false/);
    assert.equal(r.html, null);
  });

  // allow: Kill Compat
  // Compat / fail
  it('should exit 2 for a bad flag value before it reads the report when the report is missing too', () => {
    const r = spawnSync(process.execPath, [join(HERE, 'build-report.mjs'), join(dir, 'none.md'), join(dir, 'none.html')],
      { encoding: 'utf8', env: { ...process.env, REPLY_STYLE_KIGOU_ENABLED: 'true', BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: 'maybe' } });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /BRANCH_SUMMARY_FORMAT_CHECK_ENABLED=maybe is not valid/);
  });
});
