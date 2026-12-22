// Random question files and answer lines: no throw, no hang, no answer for a question that is not there (ADR 0033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mergeAnswers, parseLine, readAnswers } from './answers.mjs';
import { answerLine } from './page.mjs';
import { checkQuestions, readQuestions } from './questions.mjs';

const SEED = 20261222, CASES = 300, LIMIT_MS = 1000, TIME = '2026-12-22T10:00:00.000Z';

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

const FILE_TOKENS = ['Q1:', 'Q2: title', 'Q1', '(A)', '(B) text', '(a)', '+', '  + pro', '-', '  - con', 'brief:', 'brief: work', 'source: s', 'why:', 'gain: g', 'doing: d',
  'context: c', 'recommended: A, r', 'recommended:', '\n', '\n', '\n', '\r\n', ' ', '\t', 'ก็', '😀', '\u0000', '\ud800', '{', '}', '[', ']', '"', ':', ',', 'null', '{"brief":"b","questions":['];
const LINE_TOKENS = ['Q1', 'Q2', 'q3', 'Q9', 'Q1-Q3', 'Q2–3', 'Q', ' A', ' B', ' D', ' a', ':', ': note', ', ', ',', '; ', '\n', ' ', '?', ' ?:', '"', '\\', ' both', 'ก็', '😀', '\u0000', '-'];
const MD_TOKENS = ['A1: B', 'A2: words', 'A9: A', 'A1:', 'time: x', `time: ${TIME}`, 'was: A (x)', 'was:', '  more', '\n', '\n', '\n', '\n\n', '\r\n', '# title', 'ก็', ' '];
const NOTE_TOKENS = ['word', 'Q3 A', 'Q1', 'q2 b', ', ', ', Q3 A', '; Q2 B: x', ',Q1-Q2', '"', '\\', '\\"', ':', '(x)', 'A5: x', 'time: x', 'was: x (y)', '?', '-', 'ก็', '😀', '  ', '\r', '\u2028A2: B', '\u2029'];
const junk = (r, tokens, max = 40) => r.many(max, () => r.pick(tokens)).join('');

const QUESTIONS = ['Q1', 'Q2', 'Q3'].map(id => ({ id, title: id, source: 's', context: '', doing: 'd', why: 'w', gain: 'g', recommended: 'A', reason: 'r',
  options: ['A', 'B', 'C'].map(letter => ({ letter, text: letter, pros: ['p'], cons: ['c'] })) }));
const IDS = QUESTIONS.map(q => q.id), PICKS = ['A', 'B', 'C'];
/** Random answers, one per question at most. An answer with no letter starts with a word, so its text cannot read as a letter. */
function answers(r, tokens) {
  return IDS.filter(() => r.int(3) > 0).map(id => {
    const pick = r.pick(['', ...PICKS]), note = junk(r, tokens, 6).trim();
    return { id, pick, note: pick ? note : `both ${note}`.trim(), clear: Boolean(pick) };
  });
}
const plain = list => list.map(({ id, pick, note }) => ({ id, pick, note }));
/** The same answers with every kind of line break as \n, which is how they are saved. */
const breaks = list => plain(list).map(a => ({ ...a, note: a.note.replace(/\r\n?|[\u2028\u2029]/g, '\n').trim() }));

describe('random question files', () => {
  // Fuzz / happy
  it('should give a document and a list of errors when the question text is random', () => {
    cases(1, (r, where) => {
      const text = junk(r, FILE_TOKENS);
      for (const format of ['md', 'json']) {
        const doc = readQuestions(text, format), errors = checkQuestions(doc);
        assert.equal(typeof doc.brief, 'string', where);
        assert.ok(Array.isArray(doc.questions) && Array.isArray(doc.errors), where);
        assert.ok(errors.every(e => typeof e === 'string' && e !== ''), where);
        if (doc.errors.length) assert.deepEqual(errors, doc.errors, where);
      }
    });
  });

  // Fuzz / fail
  it('should give errors and not throw when JSON values have random types', () => {
    cases(2, (r, where) => {
      const value = depth => r.pick([null, 1, true, 'x', 'Q1', 'A', [], {}, ...(depth ? [r.many(3, () => value(depth - 1)), object(depth - 1)] : [])]);
      const KEYS = ['brief', 'questions', 'id', 'title', 'options', 'letter', 'text', 'pros', 'cons', 'recommended', 'zzz'];
      const object = depth => Object.fromEntries(r.many(5, () => [r.pick(KEYS), value(depth)]));
      const doc = readQuestions(JSON.stringify({ ...object(3), zzz: 1 }), 'json');
      assert.ok(doc.errors.includes('unknown key "zzz"'), where);
      assert.deepEqual(checkQuestions(doc), doc.errors, where);
    });
  });

  // Fuzz / edge
  it('should finish in time when one line of the file is very long', () => {
    for (const piece of [' ', '\t', '(A) ', '+ ', 'Q1:', 'brief: ', ':', 'a']) {
      const long = piece.repeat(50000), start = performance.now();
      const doc = readQuestions(`brief: b${long}\nQ1: t${long}\nsource: ${long}x\nrecommended: A${long}x\n(A) ${long}x\n  + ${long}x`, 'md');
      assert.equal(doc.questions[0].id, 'Q1');
      assert.ok(checkQuestions(doc).length > 0);
      assert.ok(performance.now() - start < LIMIT_MS, JSON.stringify(piece));
    }
  });
});

describe('random answer lines', () => {
  // Fuzz / fail
  it('should never give a question or a letter that is not in the file when the line is random', () => {
    cases(3, (r, where) => {
      const line = junk(r, LINE_TOKENS, 12), got = parseLine(line, QUESTIONS), at = `${where}: ${JSON.stringify(line)}`;
      assert.ok(got.answers.length > 0 !== got.errors.length > 0, at);
      assert.ok(got.answers.every(a => IDS.includes(a.id) && ['', ...PICKS].includes(a.pick)), at);
      assert.equal(new Set(got.answers.map(a => a.id)).size, got.answers.length, at);
    });
  });

  // Fuzz / happy
  it('should read back the same letter and note when the page copies one answer', () => {
    cases(4, (r, where) => {
      const id = r.pick(IDS), pick = r.pick(['', ...PICKS]), note = junk(r, NOTE_TOKENS, 6).trim();
      if (!pick && !note) return; // nothing is answered, so there is nothing to read back
      const line = answerLine([{ id, pick, note }]), got = parseLine(line, QUESTIONS);
      assert.deepEqual(got.errors, [], `${where}: ${line}`);
      assert.deepEqual(breaks(got.answers), breaks([{ id, pick, note }]), `${where}: ${line}`);
    });
  });

  // Fuzz / happy
  it('should read back every answer when the page copies several', () => {
    cases(5, (r, where) => {
      const items = answers(r, NOTE_TOKENS);
      if (!items.length) return;
      const line = answerLine(items), got = parseLine(line, QUESTIONS);
      assert.deepEqual(got.errors, [], `${where}: ${line}`);
      assert.deepEqual(breaks(got.answers), breaks(items), `${where}: ${line}`);
    });
  });

  // Fuzz / edge
  it('should finish in time when the line is very long', () => {
    for (const piece of [' ', ',', ', ', '\n', '"', '\\', 'Q1', ', Q1', '?', '-']) {
      const start = performance.now(), got = parseLine(`Q1 A: "${piece.repeat(20000)}x`, QUESTIONS);
      assert.ok(got.answers.length > 0 !== got.errors.length > 0, JSON.stringify(piece));
      assert.ok(performance.now() - start < LIMIT_MS, JSON.stringify(piece));
    }
  });
});

describe('random answers files', () => {
  // Fuzz / happy
  it('should read back every saved answer when notes have many lines and the file is random', () => {
    cases(6, (r, where) => {
      const md = junk(r, MD_TOKENS), list = answers(r, [...NOTE_TOKENS, '\n', '\n  ', '\n\n']);
      const merged = mergeAnswers(md, list, TIME), map = readAnswers(merged.md, QUESTIONS), at = `${where}: ${JSON.stringify({ md, list })}`;
      assert.deepEqual(plain(merged.saved), plain(list), at);
      assert.deepEqual(list.map(({ id }) => ({ id, pick: map.get(id)?.pick, note: map.get(id)?.note })), breaks(list), at);
      assert.equal(mergeAnswers(merged.md, list, '2027-01-01T00:00:00.000Z').md, merged.md, at);
    });
  });
});
