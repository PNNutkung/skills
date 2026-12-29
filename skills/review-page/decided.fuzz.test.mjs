// Random question files, lines and answers files with decisions D<n>: no throw, no hang, nothing saved for a decision that is not there (ADR 0049).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mergeAnswers, parseLine, readAnswers } from './answers.mjs';
import { answerLine } from './page.mjs';
import { checkQuestions, readQuestions, sameShape } from './questions.mjs';

const SEED = 20261229, CASES = 300, LIMIT_MS = 1000, TIME = '2026-12-29T10:00:00.000Z';

/** mulberry32: a small seeded generator -> { int(n), pick(list), many(max, make) }. */
function random(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = n => Math.floor(next() * n);
  return { int, pick: list => list[int(list.length)], many: (max, make) => Array.from({ length: int(max + 1) }, make) };
}
/** Runs body(r, where) for each case; a case that takes a second or more fails. */
function cases(offset, body) {
  for (let i = 0; i < CASES; i++) {
    const where = `seed ${SEED + offset}, case ${i}`, start = performance.now();
    body(random(SEED + offset + i * 7919), where);
    assert.ok(performance.now() - start < LIMIT_MS, `${where} took too long`);
  }
}
const junk = (r, tokens, max = 40) => r.many(max, () => r.pick(tokens)).join('');

const FILE_TOKENS = ['Q1: t', 'D1: t', 'D1:', 'D2: title', 'D1', '(A) a', '(B) b', '(a)', '  + pro', '  - con', '  ◆ detail', 'brief: work', 'source: s', 'matters: looks', 'matters:', 'decided: A, r', 'decided: C',
  'decided:', 'recommended: A, r', '\n', '\n', '\n', '\n', '\r\n', ' ', 'ก็', '\u0000', '{', '"'];
const LINE_TOKENS = ['Q1', 'D1', 'D2', 'd3', 'D9', 'D1-D3', 'D', ' A', ' B', ' Z', ' a', ':', ': note', ', ', ',', '; ', '\n', ' ', '?', '"', '\\', ' both', 'ก็', '\u0000', '-'];
const NOTE_TOKENS = ['word', 'D3 A', 'Q1', ', ', ', D3 A', '; D2 B: x', ', Q1 B', ',D1-D2', '"', '\\', ':', 'D5: x', 'A5: x', 'time: x', 'was: x (y)', '?', 'ก็', '  ', '\r', '\u2028D2: B'];
const MD_TOKENS = ['D1: B', 'D2: words', 'D9: A', 'D1:', 'A1: B', `time: ${TIME}`, 'was: A (x)', '  more', '\n', '\n', '\n\n', '\r\n', '# title', ' '];
const PICKS = ['A', 'B', 'C'], options = PICKS.map(letter => ({ letter, text: letter, pros: [], cons: [] }));
const QUESTIONS = [{ id: 'Q1', title: 'q', options }], DECISIONS = ['D1', 'D2', 'D3'].map(id => ({ id, title: id, source: '', options, decided: 'A', reason: 'r' }));
const IDS = ['Q1', 'D1', 'D2', 'D3'];
const plain = list => list.map(({ id, pick, note }) => ({ id, pick, note }));
const breaks = list => plain(list).map(a => ({ ...a, note: a.note.replace(/\r\n?|[\u2028\u2029]/g, '\n').trim() }));
function answers(r, tokens, ids) {
  return ids.filter(() => r.int(3) > 0).map(id => {
    const pick = r.pick(['', ...PICKS]), note = junk(r, tokens, 6).trim();
    return { id, pick, note: note || (pick ? '' : 'x'), clear: Boolean(pick), words: !pick };
  });
}

describe('random files with decisions', () => {
  // Parse / edge
  it('should give a document that is the same shape as itself when the text is random', () => {
    cases(1, (r, where) => {
      const doc = readQuestions(`brief: b\n${junk(r, FILE_TOKENS)}`, 'md'), errors = checkQuestions(doc);
      assert.ok(errors.every(e => typeof e === 'string' && e !== ''), where);
      assert.deepEqual(sameShape(doc, doc), [], where);
      for (const d of doc.decisions ?? []) assert.match(d.id, /^D\d+$/, where);
    });
  });

  // Parse / edge
  it('should finish in time when one line of a decision is very long', () => {
    for (const piece of [' ', '\t', '(A) ', 'D1:', 'decided: ', ':', 'a', '◆ ']) {
      const long = piece.repeat(50000), start = performance.now();
      const { decisions } = readQuestions(`D1: t${long}\nmatters: ${long}\nsource: ${long}x\n(A) ${long}x\ndecided: A${long}x`, 'md');
      assert.equal(decisions[0].id, 'D1');
      assert.ok(performance.now() - start < LIMIT_MS, JSON.stringify(piece));
    }
  });
});

describe('random lines with decisions', () => {
  // Save / fail
  it('should never give an id or a letter that is not in the file when the line is random', () => {
    cases(2, (r, where) => {
      const line = junk(r, LINE_TOKENS, 12), got = parseLine(line, QUESTIONS, DECISIONS), at = `${where}: ${JSON.stringify(line)}`;
      assert.ok(got.answers.length > 0 !== got.errors.length > 0, at);
      assert.ok(got.answers.every(a => IDS.includes(a.id) && ['', ...PICKS].includes(a.pick)), at);
      assert.equal(new Set(got.answers.map(a => a.id)).size, got.answers.length, at);
    });
  });

  // Copy / edge
  it('should read back every answer and decision when the page copies them', () => {
    cases(3, (r, where) => {
      const items = answers(r, NOTE_TOKENS, IDS);
      if (!items.length) return;
      const line = answerLine(items), got = parseLine(line, QUESTIONS, DECISIONS);
      assert.deepEqual(got.errors, [], `${where}: ${line}`);
      assert.deepEqual(breaks(got.answers), breaks(items), `${where}: ${line}`);
    });
  });
});

describe('random decided files', () => {
  // Save / edge
  it('should read back every saved decision when the notes and the file are random', () => {
    cases(4, (r, where) => {
      const md = junk(r, MD_TOKENS), list = answers(r, [...NOTE_TOKENS, '\n', '\n\n'], ['D1', 'D2', 'D3']);
      const merged = mergeAnswers(md, list, TIME, 'D'), map = readAnswers(merged.md, DECISIONS, 'D'), at = `${where}: ${JSON.stringify({ md, list })}`;
      assert.deepEqual(plain(merged.saved), plain(list), at);
      assert.deepEqual(list.map(({ id }) => ({ id, pick: map.get(id)?.pick, note: map.get(id)?.note })), breaks(list), at);
      assert.equal(mergeAnswers(merged.md, list, '2027-01-01T00:00:00.000Z', 'D').md, merged.md, at);
    });
  });
});
