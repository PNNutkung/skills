// Kigou details in the texts of a question, and the limit of words in a line (docs/adr/0047-kigou-options.md).
// flags: defaults (the flags are passed in env objects, never read from process.env here)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseQuestions, renderPage, splitText } from './page.mjs';
import { checkQuestions, kigouLimit, layoutErrors, readQuestions, sameShape } from './questions.mjs';
import { checkText, main } from './review-page.mjs';

const J = '\u3000', EN = { REVIEW_PAGE_LANGUAGE: 'en' }, FLAG = 'REPLY_STYLE_KIGOU_ENABLED';
const words = n => Array.from({ length: n }, () => 'word').join(' ');
const FULL = words(25), LONG = words(26); // the limit itself, and one word over it
const row = (level, sign, html) => `<p class="k${level}"><span>${sign}</span><span>${html}</span></p>`;
const details = (...list) => `<div class="details"><div class="kigou">${list.map(r => row(...r)).join('')}</div></div>`;

const option = (letter, over = {}) => ({ letter, text: `option ${letter}`, pros: ['fast'], cons: ['big'], ...over });
const question = (id, over = {}) => ({
  id, title: `Title ${id}`, source: 'ticket line 3', context: '', doing: 'build it', why: 'it blocks', gain: 'a page',
  recommended: 'A', reason: 'it is fast', options: [option('A'), option('B')], ...over,
});
const page = (...items) => renderPage({ title: 'T', lang: 'en', picker: { items } });
const card = (html, letter) => { const at = html.indexOf(`<b>${letter}</b>`); return html.slice(html.lastIndexOf('<', at - 1), html.indexOf('</ul>', at)); };

const MD = `brief: The work.

Q1: Keep the rule?
source: ticket line 3
  ◆ seen in \`a.mjs\`
context:
  ◆ two exist
doing: decide
why: the check is slow
  ◆ It takes 30 minutes.
  ${J}→ on 4 cores
gain: a rule
(A) Keep the old rule
  ◆ **Target**
  ${J}→ 0 missed bugs
     on the big case
  ※ see #5
  + nothing to learn
  - slow
(B) New rule
  + fast
  ◆ one more file
  - big
recommended: A, it is safe
  ◆ PR #152 shows it.
time: 2026-12-26
`;
const Q1 = {
  id: 'Q1', title: 'Keep the rule?', source: 'ticket line 3\n◆ seen in `a.mjs`', context: '\n◆ two exist', doing: 'decide',
  why: `the check is slow\n◆ It takes 30 minutes.\n${J}→ on 4 cores`, gain: 'a rule', recommended: 'A', reason: 'it is safe\n◆ PR #152 shows it.',
  options: [
    { letter: 'A', text: `Keep the old rule\n◆ **Target**\n${J}→ 0 missed bugs on the big case\n※ see #5`, pros: ['nothing to learn'], cons: ['slow'] },
    { letter: 'B', text: 'New rule\n◆ one more file', pros: ['fast'], cons: ['big'] }],
};
const toMd = list => ['brief: The work.', ...list.map(q => [
  `${q.id}: ${q.title}`, ...['source', 'context', 'doing', 'why', 'gain'].map(k => `${k}: ${q[k]}`),
  ...q.options.flatMap(o => [`(${o.letter}) ${o.text}`, ...o.pros.map(p => `  + ${p}`), ...o.cons.map(c => `  - ${c}`)]),
  `recommended: ${q.recommended}, ${q.reason}`].join('\n'))].join('\n\n');
/** A new folder with q.md and other files -> { file, at, run }. */
function setup(list, files = {}, name = 'q.md') {
  const dir = mkdtempSync(join(tmpdir(), 'details-')), at = f => join(dir, f), file = at(name);
  writeFileSync(file, name.endsWith('.json') ? JSON.stringify({ brief: 'The work.', questions: list }) : toMd(list));
  for (const [f, t] of Object.entries(files)) writeFileSync(at(f), t);
  return { file, at, run: (cmd, env = EN, ...more) => main([cmd, file, ...more], { env }) };
}
const TITLE_FIX = 'Keep a short title and put each detail on its own Kigou line below it (◆ ...)', SPLIT = 'Split it, one idea a line';

describe('reading the details of a question', () => {
  // Rows / happy
  it('should keep each Kigou line with the text above it when an option or a line of the box has some', () => {
    assert.deepEqual(parseQuestions(MD), [Q1]);
  });

  // Rows / edge
  it('should read the same questions when the lines end in CRLF', () => {
    assert.deepEqual(parseQuestions(MD.replaceAll('\n', '\r\n')), [Q1]);
  });

  // Rows / edge
  it('should join each line of a detail when it goes over three lines', () => {
    assert.equal(parseQuestions('Q1: x\n(A) one\n  ◆ a\n    b\n    c')[0].options[0].text, 'one\n◆ a b c');
  });

  // Rows / edge
  it('should not join a line to the detail when a blank line, a time line or a + line stands between them', () => {
    const md = 'Q1: x\n(A) one\n  ◆ a\n\n  lost\n(B) two\n  ◆ b\ntime: t\nlost\n(C) three\n  ◆ c\n  + pro\n  lost';
    assert.deepEqual(parseQuestions(md)[0].options.map(o => o.text), ['one\n◆ a', 'two\n◆ b', 'three\n◆ c']);
  });

  // Same / edge
  it('should drop a Kigou line when no text of the question stands above it', () => {
    const [q] = parseQuestions('◆ intro\nQ1: x\n◆ lost\nsource: s');
    assert.equal(q.title, 'x');
    assert.equal(q.source, 's');
    assert.equal(parseQuestions('Q1: a\nsource: s\nQ2: b\n◆ lost')[0].source, 's');
  });

  // Rows / happy
  it('should give the lead and the rows when a text has Kigou lines below its first line', () => {
    assert.deepEqual(splitText(`a title\n◆ one\n${J.repeat(9)}→ two\n more`), { lead: 'a title', rows: [{ level: 0, sign: '◆', text: 'one' }, { level: 4, sign: '→', text: 'two more' }] });
    assert.deepEqual(splitText('\r\n◆ one'), { lead: '', rows: [{ level: 0, sign: '◆', text: 'one' }] });
  });

  // Same / happy
  it('should leave the text as it is when it has one line or no Kigou line', () => {
    for (const text of ['', 'a → b', '◆ a', 'a\nb', '→']) assert.deepEqual(splitText(text), { lead: text, rows: [] }, JSON.stringify(text));
  });
});

describe('showing the details on the page', () => {
  // Rows / fail
  it('should keep the rows and the limit when the title or a detail has a single backtick', () => {
    const text = `use the \` key\n◆ ${LONG}\n◆ run \`x\``;
    assert.deepEqual(splitText(text), { lead: 'use the ` key', rows: [{ level: 0, sign: '◆', text: LONG }, { level: 0, sign: '◆', text: 'run `x`' }] });
    assert.equal(layoutErrors([question('Q1', { options: [option('A', { text }), option('B')] })]).length, 1);
  });

  // Same / fail
  it('should render a text that is not a string as before when a board or a script gives one', () => {
    const html = page(question('Q1', { source: 3, why: ['slow', 'costly'], options: [option('A', { text: 7 }), option('B')] }));
    assert.ok(html.includes('<dd>3</dd>') && html.includes('<dd>slow,costly</dd>') && html.includes('<b>A</b> 7 '));
  });

  // Rows / happy
  it('should show the title in bold, then the rows, then the pros and cons when an option has details', () => {
    const want = `<span class="ot"><b>A</b> Keep the old rule <span class="rec">Recommended</span></span>${details([0, '◆', '<strong>Target</strong>'], [1, '→', '0 missed bugs on the big case'], [0, '※', 'see #5'])}<ul><li class="pro">nothing to learn</li><li class="con">slow</li></ul>`;
    const html = page(Q1);
    assert.ok(html.includes(want), card(html, 'A'));
    assert.ok(html.includes('<div class="opts one">'));
  });

  // Rows / happy
  it('should show the same rows when the question is answered and folded', () => {
    const html = page({ ...Q1, answered: { pick: 'A', note: '' } });
    assert.ok(html.includes(`<div class="opt picked"><span class="ot"><b>A</b> Keep the old rule</span>${details([0, '◆', '<strong>Target</strong>'], [1, '→', '0 missed bugs on the big case'], [0, '※', 'see #5'])}<ul>`));
    assert.ok(html.includes('<div class="opts one">'));
  });

  // Box / happy
  it('should show rows in the box and the reason when their texts have details', () => {
    const html = page(Q1);
    assert.ok(html.includes(`<dd>ticket line 3${details([0, '◆', 'seen in <code>a.mjs</code>'])}</dd>`));
    assert.ok(html.includes(`<dd>the check is slow${details([0, '◆', 'It takes 30 minutes.'], [1, '→', 'on 4 cores'])}</dd>`));
    assert.ok(html.includes(`<div class="ctx">${details([0, '◆', 'two exist'])}</div>`));
    assert.ok(html.includes(`<div class="reason"><b>Why we recommend (A):</b> it is safe${details([0, '◆', 'PR #152 shows it.'])}</div>`));
  });

  // Same / happy
  it('should give the same HTML as before when no text has a detail', () => {
    const html = page(question('Q1', { context: 'a fact' }));
    assert.ok(html.includes('<dl class="why"><dt>Where this comes from</dt><dd>ticket line 3</dd><dt>What we will do</dt><dd>build it</dd><dt>Why decide now</dt><dd>it blocks</dd><dt>What you get</dt><dd>a page</dd></dl><p class="ctx">a fact</p>'
      + '<div class="opts"><label class="opt"><input type="radio" name="Q1" value="A" checked><span class="ot"><b>A</b> option A <span class="rec">Recommended</span></span><ul><li class="pro">fast</li><li class="con">big</li></ul></label>'
      + '<label class="opt"><input type="radio" name="Q1" value="B"><span class="ot"><b>B</b> option B</span><ul><li class="pro">fast</li><li class="con">big</li></ul></label></div>'
      + '<p class="reason"><b>Why we recommend (A):</b> it is fast</p>'));
    const done = page(question('Q1', { answered: { pick: 'B', note: '' } }));
    assert.ok(done.includes('<div class="opts"><div class="opt"><span class="ot"><b>A</b> option A</span><ul><li class="pro">fast</li><li class="con">big</li></ul></div><div class="opt picked"><span class="ot"><b>B</b> option B</span>'));
  });

  // Box / fail
  it('should show markup as text when random details hold it', () => {
    let seed = 7;
    const rand = n => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >>> 8) % n; };
    const bits = ['<script>', '</label>', '</dd>', '<img src=x onerror=alert(1)>', '"', '&', '`', '**', '\n◆ ', `\n${J}→ `, '\n', ' ', 'word', '[x](javascript:alert(1))'];
    const text = () => `t${Array.from({ length: rand(20) }, () => bits[rand(bits.length)]).join('')}`;
    let rows = 0;
    for (let k = 0; k < 300; k++) {
      const html = page(question('Q1', { source: text(), context: text(), why: text(), reason: text(), options: [option('A', { text: text() }), option('B')] }));
      const body = html.slice(html.indexOf('<section'), html.indexOf('</section>'));
      if (body.includes('class="details"')) rows++;
      assert.doesNotMatch(body, /<script|<img|href="javascript/);
      for (const tag of ['label', 'dd', 'div', 'span', 'p']) assert.equal(body.split(`<${tag}`).length, body.split(`</${tag}>`).length, `${tag}: ${body}`);
    }
    assert.ok(rows > 0);
  });

  // Box / happy
  it('should start the reason on its own line below its label when a page has a recommended option', () => {
    const html = page(question('Q1'));
    assert.ok(html.includes('<p class="reason"><b>Why we recommend (A):</b> it is fast</p>'));
    assert.match(html.split('</style>')[0], /\.reason ?> ?b\{[^}]*display:block/);
  });

  // Rows / edge
  it('should color the + and - signs for the dark theme when a page has pros and cons', () => {
    const css = page(question('Q1')).split('</style>')[0];
    for (const [sign, color] of [['pro', 'green'], ['con', 'red']]) assert.match(css, new RegExp(`\\[data-theme=dark\\] li\\.${sign}::?before[^{}]*\\{[^}]*--color-${color}-400`));
  });
});

describe('the limit of words in a line', () => {
  // Stop / happy
  it('should give no error when each line has exactly the limit', () => {
    const text = `${FULL}\n◆ ${FULL}\n→ ${FULL}`;
    assert.deepEqual(layoutErrors([question('Q1', { source: text, context: text, doing: text, why: text, gain: text, reason: text, options: [option('A', { text, pros: [FULL, FULL], cons: [FULL] })] })]), []);
  });

  // Stop / fail
  it('should name the question, the part and the number of words when a line is over the limit', () => {
    const over = question('Q8', { options: [option('A', { text: `${LONG}\n◆ ok\n◆ ${words(31)}`, pros: ['ok', LONG], cons: [LONG] }), option('B')] });
    assert.deepEqual(layoutErrors([question('Q1'), over]), [
      `Q8 (A) title: 26 words, the limit is 25. ${TITLE_FIX}`, `Q8 (A) detail 2: 31 words, the limit is 25. ${SPLIT}`,
      `Q8 (A) + line 2: 26 words, the limit is 25. ${SPLIT}`, `Q8 (A) - line 1: 26 words, the limit is 25. ${SPLIT}`]);
  });

  // Stop / fail
  it('should name each line of the box and the reason when it is over the limit', () => {
    for (const k of ['source', 'context', 'doing', 'why', 'gain', 'reason']) {
      assert.deepEqual(layoutErrors([question('Q2', { [k]: `${LONG}\n◆ ${LONG}` })]),
        [`Q2 ${k}: 26 words, the limit is 25. ${SPLIT}`, `Q2 ${k} detail 1: 26 words, the limit is 25. ${SPLIT}`]);
    }
  });

  // Stop / edge
  it('should count Thai words when the text has no spaces between them', () => {
    const [error] = layoutErrors([question('Q1', { why: 'ฉันกินข้าว'.repeat(9) })]);
    assert.equal(error, `Q1 why: 27 words, the limit is 25. ${SPLIT}`);
  });

  // Stop / fail
  it('should hold a text to the limit when the caller gives only the text', () => {
    const packed = toMd([question('Q1', { why: LONG })]);
    assert.deepEqual(checkText(packed), [`Q1 why: 26 words, the limit is 25. ${SPLIT}`]);
    assert.deepEqual(checkText(packed, { limit: false }), []);
  });

  // Stop / edge
  it('should ask for a title when an option has only details', () => {
    const errors = checkQuestions({ brief: 'b', errors: [], questions: [question('Q1', { options: [option('A', { text: '\n◆ a' }), option('B')] })] });
    assert.deepEqual(errors, ['Q1 (A) needs a text']);
  });
});

describe('a copy with details', () => {
  const doc = q => ({ brief: 'b', questions: [q], errors: [] });

  // Copy / fail
  it('should name the part when the copy has fewer or more details than the source', () => {
    const copy = question('Q1', { why: 'x', options: [option('A', { text: 'a\n◆ 1' }), option('B')] });
    const source = question('Q1', { why: 'x\n◆ 1', options: [option('A', { text: 'a\n◆ 1\n◆ 2\n◆ 3' }), option('B')] });
    assert.deepEqual(sameShape(doc(source), doc(copy)), ['Q1 why: the copy has 0 details but the source has 1', 'Q1 (A): the copy has 1 details but the source has 3']);
    assert.deepEqual(sameShape(doc(copy), doc(source)), ['Q1 why: the copy has 1 details but the source has 0', 'Q1 (A): the copy has 3 details but the source has 1']);
  });

  // Copy / happy
  it('should give no error when each part has as many details as its source', () => {
    assert.deepEqual(sameShape(doc(Q1), doc({ ...Q1, title: 'ใช้กฎเดิมไหม' })), []);
  });
});

describe('commands with the limit', () => {
  const PACKED = question('Q2', { options: [option('A', { text: LONG }), option('B')] });
  const ERROR = `Q2 (A) title: 26 words, the limit is 25. ${TITLE_FIX}`;

  // Stop / fail
  it('should exit 1 and write no page when an open question has a packed option', () => {
    const { run, at } = setup([question('Q1'), PACKED]);
    for (const cmd of ['check', 'page']) assert.deepEqual(run(cmd), { code: 1, out: { ok: false, errors: [ERROR] } }, cmd);
    assert.equal(existsSync(at('q.html')), false);
  });

  // Json / happy
  it('should give the same page and the same errors when the questions are JSON', () => {
    const md = setup([Q1]), js = setup([Q1], {}, 'q.json');
    assert.deepEqual([md.run('page').code, js.run('page').code], [0, 0]);
    assert.equal(readFileSync(js.at('q.html'), 'utf8'), readFileSync(md.at('q.html'), 'utf8'));
    assert.deepEqual(setup([PACKED], {}, 'q.json').run('page'), setup([PACKED]).run('page'));
  });

  // Copy / fail
  it('should refuse the copy when one of its lines is over the limit', () => {
    const { run, at } = setup([question('Q2')], { 'q.th.md': toMd([PACKED]) });
    assert.deepEqual(run('page', {}), { code: 1, out: { ok: false, errors: [`the copy: ${ERROR}`] } });
    assert.equal(existsSync(at('q.html')), false);
  });

  // Copy / edge
  it('should not check the copy of a question when the question has an answer', () => {
    const { run } = setup([question('Q1'), question('Q2')], { 'q.th.md': toMd([question('Q1'), PACKED]), 'answers.md': 'A2: A\ntime: t\n' });
    assert.equal(run('page', {}).code, 0);
  });

  // Sent / happy
  it('should save the answer and write the page when the options of an old file are packed', () => {
    const { run } = setup([PACKED, question('Q3')]);
    const { code, out } = run('answers', EN, '--line', 'Q3 A');
    assert.equal(code, 0);
    assert.deepEqual([out.answered, out.open], [['Q3'], ['Q2']]);
  });

  // Sent / edge
  it('should write the next page when only an answered question is packed', () => {
    const { run } = setup([PACKED, question('Q3')], { 'answers.md': 'A2: A\ntime: t\n' });
    assert.equal(run('check').code, 0);
    assert.equal(run('page').code, 0);
  });

  // Flag / happy
  it('should write the page with its rows when the flag is false', () => {
    const { run, at } = setup([question('Q2', { options: [option('A', { text: `${LONG}\n◆ ${LONG}` }), option('B')] })]);
    for (const v of ['false', ' FALSE ']) assert.equal(run('page', { ...EN, [FLAG]: v }).code, 0, v);
    assert.ok(readFileSync(at('q.html'), 'utf8').includes(details([0, '◆', LONG])));
    for (const v of ['true', 'True', '']) assert.equal(run('page', { ...EN, [FLAG]: v }).code, 1, v);
  });

  // Flag / fail
  it('should exit 2 with the fix when the flag is neither true nor false', () => {
    const { run, at } = setup([question('Q1')]);
    for (const [cmd, ...more] of [['check'], ['page'], ['answers', '--line', 'Q1 A']]) {
      assert.deepEqual(run(cmd, { ...EN, [FLAG]: '0' }, ...more), { code: 2, out: { ok: false, errors: [`${FLAG}="0" is not valid: use true or false`] } }, cmd);
    }
    assert.equal(existsSync(at('answers.md')), false);
    assert.throws(() => kigouLimit({ [FLAG]: 'yes' }), /true or false/);
    assert.equal(kigouLimit(undefined), true);
  });

  // Sent / edge
  it('should stay fast when a file has 2000 answered questions', () => {
    const list = Array.from({ length: 2000 }, (_, i) => question(`Q${i + 1}`)), start = process.cpuUsage();
    assert.deepEqual(checkText(toMd(list), { answers: list.map(q => `A${q.id.slice(1)}: A\ntime: t\n`).join('') }), []);
    const { user, system } = process.cpuUsage(start);
    assert.ok(user + system < 1_500_000, `${user + system} µs`);
  });

  // Stop / edge
  it('should stay fast when an option holds a text of 1 MB', () => {
    const text = `t\n◆ ${'word '.repeat(200_000)}\n${`${J}→ x\n`.repeat(20_000)}`, start = process.cpuUsage();
    assert.equal(layoutErrors([question('Q1', { options: [option('A', { text }), option('B')] })]).length, 1);
    assert.equal(readQuestions(`brief: b\nQ1: x\n(A) ${text}`, 'md').questions[0].options[0].text.split('\n').length, 20_002);
    const { user, system } = process.cpuUsage(start);
    assert.ok(user + system < 10_000_000, `${user + system} µs`);
  });
});
