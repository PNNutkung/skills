import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SCRIPT as PAGE_SCRIPT, answerLine, inline, labels, pageFor, parseQuestions, pickSource, renderMarkdown, renderPage, writePage } from './page.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'review-page-'));
const SCRIPT = /<script>([\s\S]*?)<\/script>/g;

describe('markdown to html', () => {
  // Static / happy
  it('should render headings, emphasis, code, lists, tables and quotes when the markdown has them', () => {
    const html = renderMarkdown([
      '# Title', '', 'Some **bold**, *em* and `code` text.', '', '- one', '  - nested', '- [x] done', '',
      '1. first', '2. second', '', '| a | b |', '|---|--:|', '| 1 | 2 |', '', '> quoted', '', '---', '',
      '```js', 'const x = 1 < 2;', '```',
    ].join('\n'));
    for (const part of ['<h1 id="title">Title</h1>', '<strong>bold</strong>', '<em>em</em>', '<code>code</code>',
      '<li>one<ul><li>nested</li></ul></li>', '<input type="checkbox" checked disabled> done', '<ol><li>first</li><li>second</li></ol>',
      '<th class="short">a</th>', '<td class="short" style="text-align:right">2</td>', '<blockquote><p>quoted</p></blockquote>', '<hr>',
      '<pre><code class="lang-js">const x = 1 &lt; 2;</code></pre>']) {
      assert.ok(html.includes(part), `missing ${part} in\n${html}`);
    }
  });

  // Escape / happy
  it('should keep http and https links live when a link uses them', () => {
    assert.ok(renderMarkdown('[a](https://x.test/p?q=1&r=2)').includes('<a href="https://x.test/p?q=1&amp;r=2" rel="noopener noreferrer">a</a>'));
    assert.ok(renderMarkdown('[b](http://x.test)').includes('<a href="http://x.test"'));
  });

  // Escape / fail
  it('should show raw html as text and drop the link when the markdown holds a script or a javascript link', () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1)) <img src=x onerror=alert(1)>\n\n[y](data:text/html,1)');
    assert.ok(!/<script|<img|href="javascript|href="data/i.test(html), html);
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(html.includes('x (javascript:alert(1))'));
  });

  // Mermaid / happy
  it('should turn a mermaid fence into an escaped mermaid block when the markdown has one', () => {
    assert.ok(renderMarkdown('```mermaid\nflowchart LR\n  a --> b["<b>"]\n```').includes('<pre class="mermaid">flowchart LR\n  a --&gt; b[&quot;&lt;b&gt;&quot;]</pre>'));
  });

  // Static / edge
  it('should keep a fence open to the end when the markdown never closes it', () => {
    assert.ok(renderMarkdown('```\n# not a heading').includes('<pre><code># not a heading</code></pre>'));
  });
});

describe('questions file', () => {
  const QS = [
    'Q1: Which pages?', 'source: ticket line 2', 'context: the ticket does not say', 'doing: add the button', 'why: staff retype reports', 'gain: no retyping', '(A) both', '  + nothing lost', '  - more work', '(B) sales only', '  + small', '  - stock left out',
    'recommended: B, small first', 'time: 2026-12-08T09:00:00Z', 'Q12: Flag?', '(A) yes', '  + safe', '  - one more flag', '(B) no', '  + simple', '  - no way back', 'recommended: A',
  ].join('\n');

  // Picker / happy
  it('should read each question with options, pros, cons and the recommended letter when the file is in the dod format', () => {
    assert.deepEqual(parseQuestions(QS), [
      { id: 'Q1', title: 'Which pages?', source: 'ticket line 2', context: 'the ticket does not say', doing: 'add the button', why: 'staff retype reports', gain: 'no retyping', recommended: 'B', reason: 'small first', options: [
        { letter: 'A', text: 'both', pros: ['nothing lost'], cons: ['more work'] },
        { letter: 'B', text: 'sales only', pros: ['small'], cons: ['stock left out'] }] },
      { id: 'Q12', title: 'Flag?', source: '', context: '', doing: '', why: '', gain: '', recommended: 'A', reason: '', options: [
        { letter: 'A', text: 'yes', pros: ['safe'], cons: ['one more flag'] },
        { letter: 'B', text: 'no', pros: ['simple'], cons: ['no way back'] }] },
    ]);
  });

  // Picker / happy
  it('should show what, why, gain and the reason for the recommendation when a question has them', () => {
    const html = renderPage({ markdown: '# Q', picker: { items: parseQuestions(QS) }, lang: 'th' });
    const q1 = html.slice(html.indexOf('data-item="Q1"'), html.indexOf('data-item="Q12"'));
    assert.match(q1, /<dl class="why"><dt>ที่มา<\/dt><dd>ticket line 2<\/dd><dt>จะทำอะไร<\/dt><dd>add the button<\/dd><dt>ทำไมต้องตัดสินใจตอนนี้<\/dt><dd>staff retype reports<\/dd><dt>ทำแล้วได้อะไร<\/dt><dd>no retyping<\/dd><\/dl>/);
    assert.match(q1, /<p class="reason"><b>เหตุผลที่แนะนำ \(B\):<\/b> small first<\/p>/);
    const q12 = html.slice(html.indexOf('data-item="Q12"'));
    assert.ok(!q12.includes('class="why"') && !q12.includes('class="reason"'), 'a question without them shows no empty box');
  });

  // Picker / edge
  it('should show only the lines a question has and escape them when some are missing or hold markup', () => {
    const html = renderPage({ markdown: '# Q', picker: { items: parseQuestions('Q1: x\nwhy: <b>w</b>\n(A) a\n  + p\n  - c\n(B) b\n  + p\n  - c\nrecommended: A; <i>r</i>\n') } });
    assert.match(html, /<dl class="why"><dt>Why decide now<\/dt><dd>&lt;b&gt;w&lt;\/b&gt;<\/dd><\/dl>/);
    assert.match(html, /<p class="reason"><b>Why we recommend \(A\):<\/b> &lt;i&gt;r&lt;\/i&gt;<\/p>/);
  });

  // Picker / edge
  it('should return no questions when the file is empty or has no question line', () => {
    assert.deepEqual(parseQuestions(''), []);
    assert.deepEqual(parseQuestions('just notes\n(A) stray'), []);
  });
});

describe('answer line', () => {
  // Picker / happy
  it('should join picks and notes into one line when the user picks options', () => {
    assert.equal(answerLine([{ id: 'Q1', pick: 'A', note: '' }, { id: 'Q8', pick: 'B', note: ' but log the path ' }]), 'Q1 A, Q8 B: but log the path');
  });

  // RetroPick / happy
  it('should write proposal ids the same way when the items are retro proposals', () => {
    assert.equal(answerLine([{ id: 'P1', pick: 'A', note: '' }, { id: 'P2', pick: 'B', note: '' }]), 'P1 A, P2 B');
  });

  // Picker / edge
  it('should write a question mark when an item has no pick', () => {
    assert.equal(answerLine([{ id: 'Q3', pick: '', note: 'unsure' }]), 'Q3 ?: unsure');
  });
});

describe('whole page', () => {
  const picker = { items: [{ id: 'Q1', title: 'Which?', options: [{ letter: 'A', text: 'x', pros: ['p'], cons: ['c'] }, { letter: 'B', text: 'y', pros: ['p2'], cons: ['c2'] }], recommended: 'B' }] };

  // Escape / happy
  it('should set a strict csp with no network when the page has no mermaid block', () => {
    const html = renderPage({ title: 'T <1>', markdown: '# Hi' });
    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.includes("default-src 'none'"));
    assert.ok(!html.includes('cdn.jsdelivr.net'));
    assert.ok(html.includes('<title>T &lt;1&gt;</title>'));
  });

  // Mermaid / happy
  it('should load one pinned mermaid script with an integrity hash when the page has a mermaid block', () => {
    const html = renderPage({ title: 'T', markdown: '```mermaid\nflowchart LR\n a-->b\n```' });
    const tags = html.match(/<script src="[^"]+"[^>]*>/g) ?? [];
    assert.equal(tags.length, 1);
    assert.match(tags[0], /src="https:\/\/cdn\.jsdelivr\.net\/npm\/mermaid@\d+\.\d+\.\d+\/dist\/mermaid\.min\.js" integrity="sha384-[A-Za-z0-9+/=]+" crossorigin="anonymous"/);
    assert.ok(html.includes('script-src https://cdn.jsdelivr.net'));
  });

  // Zoom / happy
  it('should add its zoom script by hash after the mermaid file when the page has a mermaid block', () => {
    const html = renderPage({ title: 'T', markdown: '```mermaid\nflowchart LR\n a-->b\n```', lang: 'th' });
    const inline = [...html.matchAll(SCRIPT)].map(m => m[1]);
    assert.deepEqual(inline, [PAGE_SCRIPT]);
    assert.ok(html.indexOf('mermaid.min.js') < html.indexOf('<script>'));
    assert.ok(html.includes(`'sha256-${createHash('sha256').update(PAGE_SCRIPT, 'utf8').digest('base64')}'`));
    assert.ok(PAGE_SCRIPT.includes('useMaxWidth: false') && PAGE_SCRIPT.includes('zoomable'));
    assert.ok(html.includes('data-zoom-fit="พอดีความกว้าง"'));
  });

  // Picker / happy
  it('should preselect the recommended option and give each item a note box when a picker is given', () => {
    const html = renderPage({ title: 'T', markdown: '', picker });
    assert.ok(html.includes('<input type="radio" name="Q1" value="B" checked>'));
    assert.ok(html.includes('<input type="radio" name="Q1" value="A">'));
    assert.ok(html.includes('data-note="Q1"'));
    assert.ok(html.includes('id="copy"'));
  });

  // Escape / happy
  it('should allow only its own inline script by hash when a picker is given', () => {
    const html = renderPage({ title: 'T', markdown: '', picker });
    const inline = [...html.matchAll(SCRIPT)].map(m => m[1]);
    assert.equal(inline.length, 1);
    const hash = createHash('sha256').update(inline[0], 'utf8').digest('base64');
    assert.ok(html.includes(`'sha256-${hash}'`));
  });

  // Lang / happy
  it('should write thai labels when lang is th', () => {
    const html = renderPage({ title: 'T', markdown: '', picker, lang: 'th' });
    assert.ok(html.includes('<html lang="th" '));
    assert.ok(html.includes('แนะนำ'));
  });

  // Fail / edge
  it('should say the document is empty when the markdown is blank', () => {
    assert.ok(renderPage({ title: 'T', markdown: '  \n' }).includes('class="empty"'));
  });
});

describe('language copy', () => {
  // Lang / happy
  it('should pick the file in the asked language when it is next to the markdown', () => {
    const d = tmp();
    for (const f of ['report.md', 'report.th.md', 'report.ja.md']) writeFileSync(join(d, f), f);
    assert.equal(pickSource(join(d, 'report.md'), { lang: 'th' }), join(d, 'report.th.md'));
  });

  // Lang / edge
  it('should pick the only language copy when no language is asked', () => {
    const d = tmp();
    for (const f of ['report.md', 'report.th.md', 'report-2.md']) writeFileSync(join(d, f), f);
    assert.equal(pickSource(join(d, 'report.md')), join(d, 'report.th.md'));
  });

  // Lang / fail
  it('should keep the english file when there is no copy or more than one', () => {
    const d = tmp();
    writeFileSync(join(d, 'a.md'), 'a');
    assert.equal(pickSource(join(d, 'a.md')), join(d, 'a.md'));
    for (const f of ['a.th.md', 'a.ja.md']) writeFileSync(join(d, f), f);
    assert.equal(pickSource(join(d, 'a.md')), join(d, 'a.md'));
    assert.equal(pickSource(join(d, 'a.md'), { lang: 'de' }), join(d, 'a.md'));
  });
});

describe('long heading lines', () => {
  // Escape / edge
  it('should render a heading with a long run of spaces in under a second when the markdown is hostile', () => {
    const t0 = performance.now();
    const html = renderMarkdown(`# a${' '.repeat(50000)}x`);
    assert.ok(performance.now() - t0 < 1000, `took ${performance.now() - t0} ms`);
    assert.match(html, /^<h1 id="[^"]*">a +x<\/h1>$/);
  });

  // Escape / happy
  it('should drop the closing hashes and keep a hash inside the text when the heading has both', () => {
    assert.equal(renderMarkdown('## Title ##  '), '<h2 id="title">Title</h2>');
    assert.equal(renderMarkdown('# a#b'), '<h1 id="a-b">a#b</h1>');
    assert.equal(renderMarkdown('# C# ###'), '<h1 id="c">C#</h1>');
    assert.equal(renderMarkdown('# a#'), '<h1 id="a">a#</h1>');
    assert.match(renderMarkdown('# #'), /^<h1 id="[^"]*"><\/h1>$/);
    assert.equal(renderMarkdown('#no-space'), '<p>#no-space</p>');
  });
});

describe('page style', () => {
  // Pages / happy
  it('should wrap the document in a Tailwind prose article when the page has markdown', () => {
    const html = renderPage({ title: 'T', markdown: '# H\n\ntext' });
    assert.match(html, /<main>\n<div class="tools"><button id="theme" class="icon-btn" type="button" aria-pressed="false" aria-label="Dark theme" title="Dark theme"><svg class="icon i-moon"[^]*?<\/svg><svg class="icon i-sun"[^]*?<\/svg><\/button><\/div>\n<article class="prose prose-slate dark:prose-invert max-w-none"><h1 id="h">H<\/h1>\n<p>text<\/p><\/article>/);
    assert.match(html, /<style>\/\* built from page\.tw\.css [^]*?\/\*! tailwindcss v4\.3\.5 \| MIT License/);
  });

  // Picker / edge
  it('should leave the picker outside any article when the page has only questions', () => {
    const html = renderPage({ title: 'T', picker: { items: [{ id: 'Q1', title: 'q', options: [{ letter: 'A', text: 'a', pros: [], cons: [] }], recommended: 'A' }] } });
    assert.doesNotMatch(html, /<article/);
    assert.match(html, /class="item"/);
  });

  // Static / edge
  // allow: Blank Move
  it('should keep page.css built from the current page.tw.css when the style source changes', () => {
    const dir = new URL('.', import.meta.url).pathname;
    const css = readFileSync(join(dir, 'page.css'), 'utf8');
    const src = createHash('sha256').update(readFileSync(join(dir, 'page.tw.css'))).digest('hex');
    assert.match(css, new RegExp(`^/\\* built from page\\.tw\\.css sha256:${src} by build-css\\.mjs`), 'run node skills/review-page/build-css.mjs');
  });
});

describe('themes, signs and tables', () => {
  // Pages / happy
  it('should open in the light theme with a dark theme button and its script when the page has no diagram or picker', () => {
    const html = renderPage({ title: 'T', markdown: 'text', lang: 'th' });
    assert.match(html, /<html lang="th" data-theme="light" /);
    assert.match(html, /<button id="theme" class="icon-btn" type="button" aria-pressed="false" aria-label="ธีมมืด" title="ธีมมืด"><svg class="icon i-moon" [^>]*aria-hidden="true"/);
    assert.ok(html.includes(`script-src 'sha256-${createHash('sha256').update(PAGE_SCRIPT, 'utf8').digest('base64')}'`));
    assert.deepEqual([...html.matchAll(SCRIPT)].map(m => m[1]), [PAGE_SCRIPT]);
    assert.doesNotMatch(html, /cdn\.jsdelivr/);
  });

  // Pages / happy
  it('should mark a plus line as a pro and a minus line as a con when a list holds pros and cons', () => {
    assert.equal(renderMarkdown('- + fast\n- - one more flag\n- \u2212 slow\n- -x'),
      '<ul><li><span class="sign pro">+</span> fast</li><li><span class="sign con">\u2212</span> one more flag</li><li><span class="sign con">\u2212</span> slow</li><li>-x</li></ul>');
  });

  // Pages / edge
  it('should put a table in a box that scrolls only on a narrow screen when the markdown has a table', () => {
    assert.equal(renderMarkdown('a | b\n--|--\n1 | 2'), '<div class="table-wrap"><table><thead><tr><th class="short">a</th><th class="short">b</th></tr></thead><tbody><tr><td class="short">1</td><td class="short">2</td></tr></tbody></table></div>');
  });
});

describe('page labels', () => {
  // Pages / happy
  it('should write each label in sentence case and start each button with a verb when the page is in English', () => {
    const html = renderPage({ title: 'T', markdown: '```mermaid\nflowchart LR\n a-->b\n```', picker: { items: [{ id: 'Q1', title: 'q', options: [{ letter: 'A', text: 'a', pros: [], cons: [] }], recommended: 'A' }] } });
    assert.match(html, /data-zoom-in="Zoom in" data-zoom-out="Zoom out" data-zoom-reset="Actual size" data-zoom-fit="Fit to width"/);
    assert.match(html, /<span class="rec">Recommended<\/span>/);
    assert.match(html, /<button id="copy" class="icon-btn" type="button" aria-label="Copy answers" title="Copy answers" data-copy="Copy answers" data-copied="Copied" data-select="Select the answers and copy them"><svg class="icon i-copy"[^]*?<svg class="icon i-check"[^]*?<\/button>/);
    assert.match(html, /placeholder="Note \(optional\)"/);
    assert.match(renderPage({ title: 'T' }), /<p class="empty">This document has no content\.<\/p>/);
  });
});

describe('table columns and status badges', () => {
  // Pages / happy
  it('should keep short columns on one line and let the long column wrap when a table has a long text column', () => {
    const long = 'x'.repeat(25);
    const html = renderMarkdown(`ID | Text | Kinds\n--|--|--\nPages | ${long} | happy, fail, edge`);
    assert.match(html, /<th class="short">ID<\/th><th>Text<\/th><th class="short">Kinds<\/th>/);
    assert.match(html, new RegExp(`<td class="short">Pages</td><td>${long}</td><td class="short">happy, fail, edge</td>`));
    assert.match(renderMarkdown(`| a |\n|--|\n| ${'x'.repeat(24)} |`), /<td class="short">/, '24 characters still count as short');
    assert.match(renderMarkdown(`| ${'h'.repeat(25)} |\n|--|\n| x |`), /<th>h+<\/th><\/tr><\/thead><tbody><tr><td>x<\/td>/, 'a long header makes the column long');
  });

  // Pages / happy
  it('should color a status cell green, red or amber when a result or status column holds only a status', () => {
    const html = renderMarkdown('item | result\n--|--\nA | pass\nB | ไม่ผ่าน\nC | รอ Nut\nD | passing soon');
    assert.match(html, /<td class="short"><span class="status ok">pass<\/span><\/td>/);
    assert.match(html, /<span class="status bad">ไม่ผ่าน<\/span>/);
    assert.match(html, /<span class="status wait">รอ Nut<\/span>/);
    assert.match(html, /<td class="short">passing soon<\/td>/);
    assert.match(renderMarkdown('| สถานะ |\n|--|\n| failed |'), /status bad/);
    assert.match(renderMarkdown('| ผล |\n|--|\n| ok |'), /status ok/);
    assert.match(renderMarkdown('| Status |\n|--|\n| done |'), /status ok/);
    assert.equal(renderMarkdown('id | note\n--|--\nFail | รอ CI'), '<div class="table-wrap"><table><thead><tr><th class="short">id</th><th class="short">note</th></tr></thead><tbody><tr><td class="short">Fail</td><td class="short">รอ CI</td></tr></tbody></table></div>', 'other columns keep plain text');
    assert.doesNotMatch(renderMarkdown('pass | x\n--|--\n1 | 2'), /status/, 'a header cell is never a badge');
  });

  // Pages / happy
  it('should color a severity red, amber or gray when a severity or level column holds it', () => {
    const html = renderMarkdown('n | ระดับ | Severity\n--|--|--\n1 | สูง | critical\n2 | กลาง | medium\n3 | ต่ำ | nit\n4 | odd | odd');
    for (const [cls, word] of [['bad', 'สูง'], ['bad', 'critical'], ['wait', 'กลาง'], ['wait', 'medium'], ['info', 'ต่ำ'], ['info', 'nit']]) assert.match(html, new RegExp(`<span class="status ${cls}">${word}</span>`));
    assert.match(html, /<td class="short">odd<\/td><td class="short">odd<\/td>/);
    assert.match(renderMarkdown('| Level |\n|--|\n| high |'), /status bad/);
    assert.match(renderMarkdown('| Priority |\n|--|\n| low |'), /status info/);
    assert.doesNotMatch(renderMarkdown('| Severity |\n|--|\n| pass |'), /status/, 'a status word is not a severity');
  });

  // Pages / happy
  it('should color a confirmed finding red, a plausible one amber and a refuted one gray when a status column holds it', () => {
    const html = renderMarkdown('| สถานะ |\n|--|\n| confirmed |\n| plausible |\n| refuted |\n| ยืนยัน |\n| น่าจะจริง |\n| ตกไป |');
    for (const [cls, word] of [['bad', 'confirmed'], ['wait', 'plausible'], ['info', 'refuted'], ['bad', 'ยืนยัน'], ['wait', 'น่าจะจริง'], ['info', 'ตกไป']]) assert.match(html, new RegExp(`<span class="status ${cls}">${word}</span>`));
    assert.doesNotMatch(renderMarkdown('| Status |\n|--|\n| high |'), /status/, 'a severity word is not a status');
  });

  // Pages / edge
  it('should keep each field on its own line and badge the result when a paragraph is a docs/verify section', () => {
    assert.equal(renderMarkdown('env: cloud\nresult: fail\nexpect: exit 0'),
      '<p class="fields">env: cloud<br>result: <span class="status bad">fail</span><br>expect: exit 0</p>');
    assert.equal(renderMarkdown('note: one\nplain text'), '<p>note: one plain text</p>');
    assert.equal(renderMarkdown('result: shipped'), '<p class="fields">result: shipped</p>');
    assert.equal(renderMarkdown('k: v'), '<p class="fields">k: v</p>');
    assert.equal(renderMarkdown(`${'k'.repeat(22)}: v`), `<p>${'k'.repeat(22)}: v</p>`, 'a long key is plain text');
  });
});

describe('list end', () => {
  // Pages / edge
  it('should end the list at a heading, a fence or a quote when no blank line comes before it', () => {
    assert.equal(renderMarkdown('- a\n# H\n- b\n```\ncode\n```\n- c\n> q\n- d\nmore'),
      '<ul><li>a</li></ul>\n<h1 id="h">H</h1>\n<ul><li>b</li></ul>\n<pre><code>code</code></pre>\n<ul><li>c</li></ul>\n<blockquote><p>q</p></blockquote>\n<ul><li>d more</li></ul>');
    assert.match(renderMarkdown('- a\n| x | y |\n|---|---|\n| 1 | 2 |'), /^<ul><li>a<\/li><\/ul>\n<div class="table-wrap"><table>/);
  });
});

describe('stale language copy', () => {
  // Lang / fail
  it('should render the english file with a warning when the markdown changed after the copy was made', () => {
    const d = tmp(), md = join(d, 'q.md'), th = join(d, 'q.th.md');
    writeFileSync(md, '# One\n');
    writeFileSync(th, '# หนึ่ง\n');
    assert.deepEqual(Object.keys(writePage(md)), ['page']);
    assert.match(readFileSync(join(d, 'q.html'), 'utf8'), /หนึ่ง/);
    writeFileSync(md, '# One\n');
    assert.match(readFileSync(writePage(md).page, 'utf8'), /หนึ่ง/, 'the same text written again keeps the copy');
    writeFileSync(md, '# One\n\n# Two\n');
    const r = writePage(md);
    assert.match(r.pageWarning, /q\.th\.md is older than q\.md/);
    const html = readFileSync(r.page, 'utf8');
    assert.match(html, /Two/);
    assert.doesNotMatch(html, /หนึ่ง/);
  });

  // Lang / happy
  it('should render the copy again when a new translation is written after the markdown changed', () => {
    const d = tmp(), md = join(d, 'q.md'), th = join(d, 'q.th.md');
    writeFileSync(md, '# One\n');
    writeFileSync(th, '# หนึ่ง\n');
    writePage(md);
    writeFileSync(md, '# One\n\n# Two\n');
    writePage(md);
    writeFileSync(th, '# หนึ่ง\n\n# สอง\n');
    const r = writePage(md);
    assert.equal(r.pageWarning, undefined);
    assert.match(readFileSync(r.page, 'utf8'), /สอง/);
  });

  // Lang / edge
  it('should skip a language copy that another user owns when the folder is shared', () => {
    const d = tmp();
    for (const f of ['r.md', 'r.th.md']) writeFileSync(join(d, f), f);
    const other = statSync(join(d, 'r.th.md')).uid + 1;
    assert.equal(pickSource(join(d, 'r.md'), { uid: other }), join(d, 'r.md'));
    assert.equal(pickSource(join(d, 'r.md'), { lang: 'th', uid: other }), join(d, 'r.md'));
    assert.equal(pickSource(join(d, 'r.md')), join(d, 'r.th.md'));
  });
});

describe('writing the page', () => {
  // Pages / happy
  it('should write a private html file next to the markdown and return its path when the markdown exists', () => {
    const d = tmp();
    writeFileSync(join(d, 'report.md'), '# Report\n\nok');
    const r = writePage(join(d, 'report.md'), { title: 'Report' });
    assert.deepEqual(r, { page: join(d, 'report.html') });
    assert.ok(readFileSync(r.page, 'utf8').includes('<h1 id="report">Report</h1>'));
    if (process.platform !== 'win32') assert.equal(statSync(r.page).mode & 0o777, 0o600);
  });

  // Atomic / happy
  it('should leave no temp file behind when the page is written', () => {
    const d = tmp();
    writeFileSync(join(d, 'x.md'), 'x');
    writePage(join(d, 'x.md'), { title: 'x' });
    writePage(join(d, 'x.md'), { title: 'x' });
    assert.deepEqual(readdirSync(d).sort(), ['x.html', 'x.md']);
  });

  // Lang / happy
  it('should render the thai copy when it exists', () => {
    const d = tmp();
    writeFileSync(join(d, 'q.md'), 'english');
    writeFileSync(join(d, 'q.th.md'), 'ภาษาไทย');
    const html = readFileSync(writePage(join(d, 'q.md'), { title: 'q' }).page, 'utf8');
    assert.ok(html.includes('ภาษาไทย') && !html.includes('english'));
    assert.ok(html.includes('<html lang="th" '));
  });

  // NoGit / fail
  it('should refuse and warn when the output folder is inside a git working tree', () => {
    const repo = tmp();
    execFileSync('git', ['init', '-q', repo]);
    mkdirSync(join(repo, 'docs'));
    writeFileSync(join(repo, 'docs', 'v.md'), '# v');
    const r = writePage(join(repo, 'docs', 'v.md'), { title: 'v' });
    assert.match(r.pageWarning, /inside a git working tree/);
    assert.deepEqual(readdirSync(join(repo, 'docs')), ['v.md']);
  });

  // Lang / edge
  it('should take the language copy from the output folder when the markdown is in a repo', () => {
    const repo = tmp(), out = tmp();
    execFileSync('git', ['init', '-q', repo]);
    writeFileSync(join(repo, 'adr.md'), 'english');
    writeFileSync(join(out, 'adr.th.md'), 'ไทย');
    const html = readFileSync(writePage(join(repo, 'adr.md'), { title: 'a', outDir: out }).page, 'utf8');
    assert.ok(html.includes('ไทย') && !html.includes('english'));
  });

  // Flags / happy
  it('should write nothing and add no field when the skill flag is off', () => {
    const d = tmp();
    writeFileSync(join(d, 'r.md'), 'r');
    assert.deepEqual(pageFor(false, join(d, 'r.md'), {}), {});
    assert.deepEqual(readdirSync(d), ['r.md']);
    assert.deepEqual(pageFor(true, join(d, 'r.md'), {}), { page: join(d, 'r.html') });
  });

  // NoGit / happy
  it('should write into the given output folder when the markdown is in a repo', () => {
    const repo = tmp(), out = tmp();
    execFileSync('git', ['init', '-q', repo]);
    writeFileSync(join(repo, 'v.md'), '# v');
    assert.deepEqual(writePage(join(repo, 'v.md'), { title: 'v', outDir: out }), { page: join(out, 'v.html') });
  });

  // Fail / fail
  it('should return a warning and not throw when the markdown cannot be read', () => {
    const d = tmp();
    const r = writePage(join(d, 'missing.md'), { title: 'm' });
    assert.match(r.pageWarning, /cannot render/);
    assert.deepEqual(readdirSync(d), []);
  });
});

describe('fuzz', () => {
  const PIECES = ['<script>', '</script>', '<img onerror=x>', '[a](javascript:x)', '](http://ok)', '`', '```', '```mermaid', '*', '**', '|', '|---|', '- ', '1. ', '> ', '#', '\n', '\n\n', '&', '"', "'", 'ก', ' ', '\r\n', '  ', '\t', '<!--', '-->', '[x] '];

  // fuzz: random Markdown from hostile pieces
  // Escape / edge
  it('should never emit markup from the input when the markdown is random', () => {
    let seed = 7;
    const rand = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
    for (let i = 0; i < 400; i++) {
      const md = Array.from({ length: 1 + rand(40) }, () => PIECES[rand(PIECES.length)]).join('');
      // the page's own icons are fixed markup; anything else that looks like a tag would have come from the input
      const html = renderPage({ title: md, markdown: md }).replace(/<svg class="icon i-(?:moon|sun|copy|check)" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="[^"<>]*"\/><\/svg>/g, '');
      for (const m of html.matchAll(SCRIPT)) assert.equal(m[1], PAGE_SCRIPT, md);
      assert.ok(!/<(img|iframe|object|embed|svg)\b|<[^>]*\son\w+=|href="(?!https?:)/i.test(html), md);
    }
  });
});

describe('review page Markdown blocks', () => {
  // Static / edge
  it('should keep a line with a dash as paragraph text when it is not a table separator', () => {
    assert.doesNotMatch(renderMarkdown('a | b\nc - d | e'), /<table>/);
  });

  // Static / happy
  it('should end a paragraph at a code fence, a heading or a table when one follows a text line', () => {
    assert.match(renderMarkdown('text\n```\ncode\n```'), /<p>text<\/p>\n<pre><code>code<\/code><\/pre>/);
    assert.match(renderMarkdown('text\n# Head'), /<p>text<\/p>\n<h1 id="head">Head<\/h1>/);
    assert.match(renderMarkdown('text\nh | x\n--|--\n1 | 2'), /<p>text<\/p>\n<div class="table-wrap"><table>/);
  });

  // Static / edge
  it('should join text lines into one paragraph when a line only holds a pipe', () => {
    assert.equal(renderMarkdown('a\nb | c'), '<p>a b | c</p>');
    assert.equal(renderMarkdown('a\nb'), '<p>a b</p>');
  });

  // Static / happy
  it('should render every code span when a line has more than one', () => {
    assert.equal(renderMarkdown('`a` and `b` and `c`'), '<p><code>a</code> and <code>b</code> and <code>c</code></p>');
  });

  // Static / edge
  it('should render a table when it has a header and a separator and no rows', () => {
    assert.match(renderMarkdown('a | b\n--|--'), /<table>/);
  });
});

describe('review page write', () => {
  // Atomic / fail
  it('should leave no temp file and return a warning when the page cannot be renamed into place', () => {
    const dir = tmp(), md = join(dir, 'r.md');
    writeFileSync(md, '# R');
    mkdirSync(join(dir, 'r.html'));
    mkdirSync(join(dir, 'r.html', 'block'));
    const r = writePage(md);
    assert.match(r.pageWarning, /cannot render/);
    assert.deepEqual(readdirSync(dir).filter(f => f.endsWith('.tmp')), []);
  });
});

describe('review page parts', () => {
  // Static / happy
  it('should render each quote line inside one blockquote when a quote ends the document', () => {
    assert.equal(renderMarkdown('> a\n> b'), '<blockquote><p>a b</p></blockquote>');
    assert.equal(renderMarkdown('> a\n\nafter'), '<blockquote><p>a</p></blockquote>\n<p>after</p>');
  });

  // Picker / happy
  it('should show the context line under a question when the question has one', () => {
    const html = renderPage({ title: 'q', picker: { items: [{ id: 'Q1', title: 'Pick?', context: 'seen at a.js:1', options: [{ letter: 'A', text: 'yes', pros: [], cons: [] }], recommended: 'A' }] } });
    assert.ok(html.includes('<p class="ctx">seen at a.js:1</p>'));
  });

  // Picker / happy
  it('should use the picker it is given and the first heading as the title when writePage gets an object picker', () => {
    const dir = tmp(), md = join(dir, 'b.md');
    writeFileSync(md, '# Board title\n\nQ9: not a question block\n');
    const r = writePage(md, { picker: { items: [{ id: 'Q7', title: 'Which?', options: [{ letter: 'A', text: 'a', pros: [], cons: [] }, { letter: 'B', text: 'b', pros: [], cons: [] }], recommended: 'B' }] } });
    const html = readFileSync(r.page, 'utf8');
    assert.ok(html.includes('<input type="radio" name="Q7" value="B" checked>'));
    assert.ok(html.includes('<title>Board title</title>'));
  });
});

describe('approval page parts', () => {
  // TicketOk / happy
  it('should put the code in the line and a question mark when nothing is picked', () => {
    assert.equal(answerLine([{ id: 'Ticket', pick: '', code: 'abc', note: '' }]), 'Ticket ? #abc');
    assert.equal(answerLine([{ id: 'Q1', pick: 'A' }]), 'Q1 A');
  });

  // Ticket / happy
  it('should mark the added and the removed lines when the page has changes', () => {
    const html = renderPage({ title: 'T', markdown: 'x', lang: 'en', changes: [{ kind: 'same', text: 'a <b>' }, { kind: 'old', text: 'was' }, { kind: 'new', text: 'is' }] });
    assert.match(html, /<pre>a &lt;b&gt;\n<del title="[^"]+">\u2212 was<\/del>\n<ins title="[^"]+">\+ is<\/ins><\/pre>/);
  });

  // Lang / edge
  it('should use the English words when the language has none', () => {
    assert.equal(labels('xx'), labels('en'));
    assert.notEqual(labels('th'), labels('en'));
  });
});

describe('bold text around a code span', () => {
  it('should make the whole text bold when it holds a code span', () => {
    assert.equal(inline('**`mkdir` as a lock** works'), '<strong><code>mkdir</code> as a lock</strong> works');
    assert.equal(inline('a **b `c`** and `d`'), 'a <strong>b <code>c</code></strong> and <code>d</code>');
  });

  it('should keep the text of a code span as it is when it holds Markdown marks or HTML', () => {
    assert.equal(inline('`**a** <b>` **x**'), '<code>**a** &lt;b&gt;</code> <strong>x</strong>');
  });

  it('should make nothing bold when the double stars belong to two globs', () => {
    assert.equal(inline('globs docs/** (`a`) and skills/**'), 'globs docs/** (<code>a</code>) and skills/**');
  });

  it('should keep the URL of a link whole when it holds a code span with stars', () => {
    assert.equal(inline('[a](https://x/`**`) and **b**'), '<a href="https://x/`**`" rel="noopener noreferrer">a</a> and <strong>b</strong>');
  });

  it('should drop a NUL character when the text holds one', () => {
    assert.equal(inline('a \0 0\0 b \x000\0 `c`'), 'a  0 b 0 <code>c</code>');
  });

  it('should make nothing italic when single stars stand on both sides of a code span', () => {
    assert.equal(inline('src/*.mjs, `x` and test/*.js'), 'src/*.mjs, <code>x</code> and test/*.js');
  });
});
