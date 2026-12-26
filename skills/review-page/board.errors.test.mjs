// The board question on the question page and the merge choice on the plan page (ADR 0044): boardErrors, the `above` block of a picker item
// and mergeItem. Pure: no file is written. The modules are read as namespaces, so a missing function fails its own tests only.
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as page from './page.mjs';
import * as rules from './questions.mjs';

const MERMAID_FILE = /<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/mermaid@/g;
const THAI = /[\u0E00-\u0E7F]/;
const CODE = '1a2b3c4d5e6f';

const BOARD = {
  slug: 'csv', question: 'Q2', concept: 'Export a report as CSV', diagram: 'flowchart LR\n  a --> b',
  variants: [{ id: 'A', title: 'stream', pros: ['small'], cons: ['new'] }, { id: 'B', title: 'browser', pros: ['none'], cons: ['slow'] }],
  recommended: 'A',
};
const board = (over = {}) => ({ ...BOARD, ...over });
const variants = (...ids) => ids.map(id => ({ id, title: `variant ${id}`, pros: ['p'], cons: ['c'] }));

/** One question in the Markdown format, with these letters. */
const ask = (id, letters = ['A', 'B'], recommended = 'A') => [
  `${id}: Title ${id}?`, 'source: s', 'doing: d', 'why: w', 'gain: g',
  ...letters.flatMap(l => [`(${l}) option ${l}`, '  + p', '  - c']), `recommended: ${recommended}, r`, '',
].join('\n');
const parsed = (...blocks) => rules.readQuestions(`brief: work\n\n${blocks.join('\n')}`, 'md').questions;

describe('board question against board.json', () => {
  // BoardSame / happy
  it('should give no error when id, letters and recommended option are those of the board', () => {
    assert.deepEqual(rules.boardErrors(parsed(ask('Q1'), ask('Q2')), BOARD), []);
    assert.deepEqual(rules.boardErrors(parsed(ask('Q1'), ask('Q2')), BOARD, { last: true }), []);
  });

  // BoardSame / happy
  it('should give no error when the same questions come from a JSON file', () => {
    const json = JSON.stringify({ brief: 'work', questions: parsed(ask('Q1'), ask('Q2')) });
    assert.deepEqual(rules.boardErrors(rules.readQuestions(json, 'json').questions, BOARD, { last: true }), []);
  });

  // BoardSame / fail
  it('should name the board question when no question has its id', () => {
    const errors = rules.boardErrors(parsed(ask('Q1'), ask('Q3')), BOARD);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /\bQ2\b/);
  });

  // BoardSame / fail
  it('should write (none) when the board or the question has no option and no recommended one', () => {
    const none = { id: 'Q2', options: [], recommended: '' };
    assert.deepEqual(rules.boardErrors([none], BOARD), ['Q2: questions.md has options (none), but board.json has A, B', 'Q2: questions.md recommends (none), but board.json recommends A']);
    assert.deepEqual(rules.boardErrors(parsed(ask('Q2')), { question: 'Q2' }), ['Q2: questions.md has options A, B, but board.json has (none)', 'Q2: questions.md recommends A, but board.json recommends (none)']);
  });

  // BoardSame / fail
  it('should name both lists of letters when an option is missing, added or in another order', () => {
    for (const [letters, own] of [[['A', 'B', 'C'], /A\W*B\W*C/], [['B', 'A'], /B\W*A/], [['A', 'C'], /A\W*C/]]) {
      const errors = rules.boardErrors(parsed(ask('Q1'), ask('Q2', letters)), BOARD);
      assert.equal(errors.length, 1, letters.join());
      assert.match(errors[0], own);
      assert.match(errors[0], /A\W*B/);
    }
  });

  // BoardSame / fail
  it('should name both letters when the recommended option differs', () => {
    const letters = ['C', 'D'];
    const errors = rules.boardErrors(parsed(ask('Q2', letters, 'D')), board({ variants: variants(...letters), recommended: 'C' }));
    assert.equal(errors.length, 1);
    assert.match(errors[0], /\bC\b/);
    assert.match(errors[0], /\bD\b/);
  });

  // BoardSame / fail
  it('should give one error for each difference when letters, recommended option and place all differ', () => {
    const questions = parsed(ask('Q2', ['A', 'B', 'C'], 'B'), ask('Q3'));
    assert.equal(rules.boardErrors(questions, BOARD, { last: true }).length, 3);
    assert.equal(rules.boardErrors(questions, BOARD).length, 2);
  });

  // RoundOne / fail
  it('should name the board question and the last one when last is asked and another question comes after it', () => {
    const errors = rules.boardErrors(parsed(ask('Q2'), ask('Q3')), BOARD, { last: true });
    assert.equal(errors.length, 1);
    assert.match(errors[0], /\bQ2\b/);
    assert.match(errors[0], /\bQ3\b/);
  });

  // RoundOne / edge
  it('should accept a board question in the middle when last is not asked', () => {
    assert.deepEqual(rules.boardErrors(parsed(ask('Q2'), ask('Q3')), BOARD), []);
    assert.deepEqual(rules.boardErrors(parsed(ask('Q2'), ask('Q3')), BOARD, { last: false }), []);
  });

  // BoardSame / edge
  it('should compare whole ids when another id starts with the same digits', () => {
    const errors = rules.boardErrors(parsed(ask('Q1'), ask('Q12')), board({ question: 'Q2' }));
    assert.equal(errors.length, 1);
    assert.deepEqual(rules.boardErrors(parsed(ask('Q1', ['A', 'B', 'C']), ask('Q12')), board({ question: 'Q12' }), { last: true }), []);
  });

  // BoardSame / edge
  it('should give the missing question as an error when there is no question at all', () => {
    const errors = rules.boardErrors([], BOARD);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /\bQ2\b/);
  });
});

const item = (id, over = {}) => ({ id, title: `Title ${id}`, recommended: 'A', reason: 'r', options: [{ letter: 'A', text: 'first', pros: ['p'], cons: ['c'] }, { letter: 'B', text: 'second', pros: ['p'], cons: ['c'] }], ...over });
const render = (items, more = {}) => page.renderPage({ title: 'T', picker: { items }, ...more });
const DIAGRAM = '```mermaid\nflowchart LR\n  a --> b\n```';

describe('text above the options of one question', () => {
  // RoundOne / happy
  it('should show the text as Markdown inside its question and before the options when the question is open', () => {
    const html = render([item('Q1'), item('Q2', { above: 'The **concept** of it.' })]);
    const at = html.indexOf('<strong>concept</strong>'), start = html.indexOf('data-item="Q2"');
    assert.ok(start > 0 && at > start, 'inside Q2, not above the questions');
    assert.ok(at < html.indexOf('name="Q2"'), 'before the options of Q2');
    assert.equal(html.split('<strong>concept</strong>').length, 2, 'once');
  });

  // allow: Kill RoundOne
  // RoundOne / happy
  it('should load mermaid once when the text above holds a diagram', () => {
    const html = render([item('Q1', { above: DIAGRAM })]);
    assert.ok(html.includes('<pre class="mermaid">flowchart LR\n  a --&gt; b</pre>'));
    assert.equal(html.match(MERMAID_FILE)?.length, 1);
    assert.match(html, /script-src https:\/\/cdn\.jsdelivr\.net /);
    assert.equal(render([item('Q1', { above: DIAGRAM })], { markdown: DIAGRAM }).match(MERMAID_FILE)?.length, 1, 'once when the text has one too');
  });

  // RoundOne / edge
  it('should keep the text and its diagram inside the folded question when the question is answered', () => {
    const html = render([item('Q1', { above: `The **concept**.\n\n${DIAGRAM}`, answered: { pick: 'A', note: '', was: [] } })]);
    const from = html.indexOf('data-done="Q1"'), folded = html.slice(from, html.indexOf('</details>', from));
    assert.ok(from > 0);
    assert.ok(folded.includes('<strong>concept</strong>') && folded.includes('<pre class="mermaid">'));
    assert.ok(folded.indexOf('<strong>concept</strong>') < folded.indexOf('class="opts"'));
    assert.equal(html.match(MERMAID_FILE)?.length, 1);
  });

  // allow: Kill RoundOne
  // RoundOne / fail
  it('should show raw HTML as text and load nothing from the network when the text above holds a script', () => {
    const html = render([item('Q1', { above: '<script>alert(1)</script>\n\n[x](javascript:alert(1))' })]);
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!html.includes('<script>alert(1)') && !html.includes('href="javascript'));
    assert.doesNotMatch(html, MERMAID_FILE);
  });
});

describe('copy of the board', () => {
  // BoardSame / edge
  it('should show the source with a warning when the only copy is older and no language is asked for', t => {
    const dir = mkdtempSync(join(tmpdir(), 'board-copy-')), file = join(dir, 'board.json'), copy = join(dir, 'board.th.json');
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    writeFileSync(file, '{"concept":"one"}');
    writeFileSync(copy, '{"concept":"หนึ่ง"}');
    assert.deepEqual(page.copyFor(file), { src: copy, md: '{"concept":"หนึ่ง"}' });
    writeFileSync(file, '{"concept":"two"}');
    const { src, md, warning } = page.copyFor(file);
    assert.deepEqual([src, md], [file, '{"concept":"two"}']);
    assert.match(warning, /board\.th\.json is older than board\.json/);
  });
});

describe('merge choice', () => {
  // MergeChoice / happy
  it('should offer A, B and C with a text, pros and cons and the code when the page is in English', () => {
    const it1 = page.mergeItem(CODE, 'en');
    assert.deepEqual([it1.id, it1.code, it1.recommended], ['Merge', CODE, '']);
    assert.deepEqual(it1.options.map(o => o.letter), ['A', 'B', 'C']);
    const [a, b, c] = it1.options;
    assert.match(a.text, /green/i);
    assert.match(b.text, /machine/i);
    assert.match(c.text, /ask/i);
    assert.ok(it1.title.trim());
    for (const o of it1.options) for (const list of [o.pros, o.cons]) assert.ok(list.length > 0 && list.every(t => t.trim()), o.letter);
    assert.doesNotMatch(JSON.stringify(it1), THAI);
  });

  // MergeChoice / happy
  it('should write every word in Thai with the same letters and code when the page is in Thai', () => {
    const th = page.mergeItem(CODE, 'th');
    assert.deepEqual([th.id, th.code, th.recommended, th.options.map(o => o.letter)], ['Merge', CODE, '', ['A', 'B', 'C']]);
    for (const text of [th.title, ...th.options.flatMap(o => [o.text, ...o.pros, ...o.cons])]) assert.match(text, THAI);
  });

  // MergeChoice / fail
  it('should pick nothing for the user when the page shows the merge choice', () => {
    const html = render([page.mergeItem(CODE, 'en')]);
    assert.ok(html.includes(`data-item="Merge" data-code="${CODE}"`));
    assert.equal(html.match(/<input type="radio" name="Merge" value="[ABC]">/g)?.length, 3);
    assert.doesNotMatch(html, /type="radio"[^>]*checked/);
    assert.doesNotMatch(html, /class="rec"/);
  });

  // allow: Kill MergeChoice
  // MergeChoice / edge
  it('should use the English words when the language has no words of its own', () => {
    assert.deepEqual(page.mergeItem(CODE, 'ja'), page.mergeItem(CODE, 'en'));
  });
});
