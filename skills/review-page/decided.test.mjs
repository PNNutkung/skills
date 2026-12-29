// Decisions made for the user (D<n>) in a question file: read, check, the answer line, and answers.decided.md (docs/adr/0049-decided-list.md).
// flags: defaults (the flags are passed in env objects)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidedFile, mergeAnswers, parseLine, readAnswers, saveAnswers } from './answers.mjs';
import { answerLine, parseDecisions, parseQuestions } from './page.mjs';
import { checkAnswerable, checkQuestions, layoutErrors, readQuestions, sameShape } from './questions.mjs';
import { checkText, main } from './review-page.mjs';

const EN = { REVIEW_PAGE_LANGUAGE: 'en' };
const T1 = '2026-12-20T10:00:00.000Z', T2 = '2026-12-21T10:00:00.000Z';
const LONG = Array.from({ length: 26 }, () => 'word').join(' ');
const Q1 = `Q1: Which look?
matters: looks
source: the ticket
doing: build it
why: it blocks
gain: a page
(A) rows
  + small
  - plain
(B) a table
  + full
  - dense
recommended: A, it is easy to read
`;
const D3 = `D3: Where does a change go?
(A) a file of its own
(B) answers.md
decided: A, older readers would break
`;
const D4 = `D4: Which name?
source: rules/flags.md
(A) \`X_ENABLED\`
  ◆ like the others
  + known
  - long
(B) \`X\`
decided: B, short
  ◆ one word
`;
const MD = `brief: The work.\n\n${Q1}\n${D3}\n${D4}`;
const JSON_DECISIONS = [
  { id: 'D3', title: 'Where does a change go?', options: [{ letter: 'A', text: 'a file of its own' }, { letter: 'B', text: 'answers.md' }], decided: 'A', reason: 'older readers would break' },
  { id: 'D4', title: 'Which name?', source: 'rules/flags.md', options: [{ letter: 'A', text: '`X_ENABLED`\n◆ like the others', pros: ['known'], cons: ['long'] }, { letter: 'B', text: '`X`' }], decided: 'B', reason: 'short\n◆ one word' },
];
const doc = (text = MD) => readQuestions(text, 'md');
const errorsOf = text => checkQuestions(doc(text));
const folder = () => mkdtempSync(join(tmpdir(), 'decided-'));
/** A new folder with q.md -> { dir, file, at, run }. */
function setup(text = MD, files = {}) {
  const dir = folder(), at = name => join(dir, name), file = at('q.md');
  for (const [name, body] of Object.entries({ 'q.md': text, ...files })) writeFileSync(at(name), body);
  return { dir, at, file, run: (cmd, ...more) => main([cmd, file, ...more], { env: EN, stdin: () => { throw new Error('stdin was read'); } }) };
}
const read = file => readFileSync(file, 'utf8');

describe('reading decisions', () => {
  // Parse / happy
  it('should give the title, options, choice and reason when the Markdown has decisions', () => {
    const { questions, decisions, errors } = doc();
    assert.deepEqual(errors, []);
    assert.deepEqual(questions.map(q => [q.id, q.matters, q.options.length, q.recommended]), [['Q1', 'looks', 2, 'A']]);
    assert.deepEqual(decisions, [
      { id: 'D3', title: 'Where does a change go?', source: '', options: [{ letter: 'A', text: 'a file of its own', pros: [], cons: [] }, { letter: 'B', text: 'answers.md', pros: [], cons: [] }], decided: 'A', reason: 'older readers would break' },
      { id: 'D4', title: 'Which name?', source: 'rules/flags.md', options: [{ letter: 'A', text: '`X_ENABLED`\n◆ like the others', pros: ['known'], cons: ['long'] }, { letter: 'B', text: '`X`', pros: [], cons: [] }], decided: 'B', reason: 'short\n◆ one word' },
    ]);
    assert.deepEqual(checkQuestions(doc()), []);
  });

  // Parse / happy
  it('should give the same decisions when the file is JSON', () => {
    const q = { ...doc().questions[0] };
    const json = readQuestions(JSON.stringify({ brief: 'The work.', questions: [q], decisions: JSON_DECISIONS }), 'json');
    assert.deepEqual(json, doc());
  });

  // Parse / edge
  it('should keep questions and decisions apart when they stand in any order', () => {
    const mixed = `brief: The work.\n${D3}${Q1}${D4}`;
    assert.deepEqual(doc(mixed), doc());
    assert.deepEqual(parseQuestions(mixed), doc().questions);
    assert.deepEqual(parseDecisions(mixed), doc().decisions);
    assert.equal(doc(`brief: The work.\n${D3}`).brief, 'The work.', 'the brief ends at the first decision');
  });

  // Parse / edge
  it('should pass when there are decisions and no question', () => {
    const only = doc(`brief: The work.\n${D3}`);
    assert.deepEqual([checkQuestions(only), checkAnswerable(only)], [[], []]);
  });

  // Parse / fail
  it('should name each missing or wrong part when a decision is not complete', () => {
    const wrong = {
      'D1:\n(A) a\n(B) b\ndecided: A, r': ['D1 needs a title'],
      'D1: t\n(A) a\ndecided: A, r': ['D1 needs at least two options'],
      'D1: t\n(A) a\n(A) b\ndecided: A, r': ['D1 (A) is there twice'],
      'D1: t\n(A) a\n(B)\ndecided: A, r': ['D1 (B) needs a text'],
      'D1: t\n(A) a\n(B) b': ['D1 needs decided: <letter>, <why this option>'],
      'D1: t\n(A) a\n(B) b\nrecommended: A, r': ['D1 needs decided: <letter>, <why this option>'],
      'D1: t\n(A) a\n(B) b\ndecided: A': ['D1 needs decided: <letter>, <why this option>'],
      'D1: t\n(A) a\n(B) b\ndecided: C, r': ['D1 decides C, which is not an option'],
      [`${D3}${D3}`]: ['D3 is there twice'],
    };
    for (const [text, errors] of Object.entries(wrong)) assert.deepEqual(errorsOf(`brief: b\n${Q1}${text}`), errors, text);
  });

  // Parse / fail
  it('should name the key when a JSON decision has a wrong one', () => {
    const errors = value => readQuestions(JSON.stringify({ brief: 'b', questions: [], decisions: value }), 'json').errors;
    assert.deepEqual(errors('x'), ['decisions must be a list']);
    assert.deepEqual(errors([1]), ['decision 1 must be an object']);
    assert.deepEqual(errors([{ why: 'x', options: [{ zzz: 1 }] }]), ['decision 1: unknown key "why"', 'decision 1 (?): unknown key "zzz"']);
    assert.deepEqual(errors([{ id: 'D1', why: 'x', decided: 1, options: [{ letter: 'A', zzz: 1 }, 2] }]), [
      'D1: unknown key "why"', 'D1: decided must be text', 'D1 (A): unknown key "zzz"', 'D1: option 2 must be an object']);
    assert.deepEqual(checkQuestions(readQuestions(JSON.stringify({ brief: 'b', questions: [], decisions: [{ ...JSON_DECISIONS[0], id: 'X1' }] }), 'json')), ['decision id "X1" must be D<number>']);
  });

  // Parse / edge
  it('should name each line over the word limit when a decision has long lines', () => {
    const [d] = doc(`brief: b\nD1: t\nsource: ${LONG}\n(A) ${LONG}\n  ◆ ${LONG}\n  + ${LONG}\n  - ${LONG}\n(B) b\ndecided: A, ${LONG}\n`).decisions;
    assert.deepEqual(layoutErrors([d]).map(e => e.split(':')[0]), ['D1 source', 'D1 reason', 'D1 (A) title', 'D1 (A) detail 1', 'D1 (A) + line 1', 'D1 (A) - line 1']);
    assert.deepEqual(checkText(MD.replace('decided: A, older', `decided: A, ${LONG} older`)).map(e => e.split(':')[0]), ['D3 reason']);
  });
});

describe('a line of a decision that the page does not show', () => {
  // Parse / fail
  it('should name the key when the Markdown decision has one of a question', () => {
    for (const key of ['context', 'doing', 'why', 'gain', 'matters']) {
      assert.deepEqual(errorsOf(MD.replace('decided: A, older', `${key}: excel needs it\ndecided: A, older`)), [`D3: unknown key "${key}"`], key);
    }
    assert.equal('unknown' in doc().decisions[0], false);
    assert.deepEqual(checkText(MD.replace('decided: A, older', 'context: x\ndecided: A, older')), ['D3: unknown key "context"']);
  });
});

describe('a file with no decision', () => {
  // Old / happy
  it('should have no new field when the file has no decision and no reason to ask', () => {
    const old = doc(`brief: b\n${Q1.replace('matters: looks\n', '')}`);
    assert.deepEqual(Object.keys(old), ['brief', 'questions', 'errors']);
    assert.equal('matters' in old.questions[0], false);
    assert.deepEqual(checkQuestions(old), []);
    assert.deepEqual(checkText(`brief: b\n${Q1.replace('matters: looks\n', '')}`), []);
  });

  // Old / edge
  it('should keep a note that names D3 as one note when the file has no decision', () => {
    const { questions } = doc(`brief: b\n${Q1}`);
    assert.deepEqual(parseLine('Q1 A: see the plan, D3 is good', questions), { answers: [{ id: 'Q1', pick: 'A', note: 'see the plan, D3 is good', clear: true }], errors: [] });
  });

  // Old / edge
  it('should write no decided file and no new output field when only questions are answered', () => {
    const { run, at, dir } = setup(`brief: b\n${Q1}`);
    const { code, out } = run('answers', '--line', 'Q1 B');
    assert.equal(code, 0);
    assert.deepEqual(Object.keys(out), ['ok', 'answers', 'saved', 'confirm', 'page', 'round', 'answered', 'open']);
    assert.match(read(at('answers.md')), /^A1: B\ntime: \S+\n$/);
    assert.deepEqual(readdirSync(dir).sort(), ['answers.md', 'q.html', 'q.md']);
    assert.deepEqual(run('check'), { code: 0, out: { ok: true, questions: 1 } });
  });

  // Old / fail
  it('should say that no question was found when the file has neither', () => {
    assert.deepEqual(checkQuestions(doc('brief: b\n')), ['no question found: write Q1: <question>']);
    assert.deepEqual(checkAnswerable(doc('brief: b\n')), ['no question found: write Q1: <question>']);
  });
});

describe('the reason to ask', () => {
  // Matters / happy
  it('should pass when each open question has one of the listed reasons', () => {
    for (const m of ['looks', 'design', 'scope', 'money', 'undo']) assert.deepEqual(checkText(MD.replace('matters: looks', `matters: ${m}`), { needMatters: true }), [], m);
  });

  // Matters / fail
  it('should refuse an open question when it has no reason and the caller needs one', () => {
    const text = MD.replace('matters: looks\n', '');
    const need = 'Q1 needs matters: looks, design, scope, money or undo (a step that cannot be undone). When none fits, decide it yourself and list it as D<n> with decided: <letter>, <reason>';
    assert.deepEqual(checkText(text, { needMatters: true }), [need]);
    assert.deepEqual(checkText(MD.replace('matters: looks', 'matters:'), { needMatters: true }), [need]);
    assert.deepEqual(checkText(text), []);
  });

  // Matters / fail
  it('should refuse another word when the question gives one', () => {
    for (const word of ['other', 'Looks', 'looks, scope']) {
      assert.deepEqual(checkText(MD.replace('matters: looks', `matters: ${word}`)), [`Q1 matters ${JSON.stringify(word)} must be looks, design, scope, money or undo (a step that cannot be undone)`]);
    }
  });

  // Matters / edge
  it('should need no reason when the question is answered', () => {
    const text = MD.replace('matters: looks\n', '');
    assert.deepEqual(checkText(text, { needMatters: true, answers: 'A1: B\ntime: x\n' }), []);
    assert.deepEqual(checkText('{', { needMatters: true }).length > 0, true);
  });
});

describe('an answer line with decisions', () => {
  const { questions, decisions } = doc();
  const line = text => parseLine(text, questions, decisions);
  const a = (id, pick, note = '', clear = true) => ({ id, pick, note, clear });

  // Save / happy
  it('should read questions and decisions when the line has both', () => {
    assert.deepEqual(line('Q1 A, D3 B: my file, please; d4 a'), { answers: [a('Q1', 'A'), a('D3', 'B', 'my file, please'), a('D4', 'A')], errors: [] });
    assert.deepEqual(line('D3 B').answers, [a('D3', 'B')]);
    assert.deepEqual(line('D3: put it in the ticket').answers, [a('D3', '', 'put it in the ticket', false)]);
  });

  // Save / fail
  it('should give no answer at all when a decision, a letter or a repeat is wrong', () => {
    const wrong = { 'Q1 A, D9 B': 'D9 is not a decision in this file', 'Q1 A, D3 C': 'D3 has no option C (A, B)', 'D3 A, D3 B': 'D3 is there twice in the line', 'Q1 A, D3-D4 B': 'a range is not read, write each question: "D3-D4 B"', 'Q1 A, D3': 'D3 has no answer', 'Q7 A, D3 B': 'Q7 is not a question in this file' };
    for (const [text, error] of Object.entries(wrong)) assert.deepEqual(line(text), { answers: [], errors: [error] }, text);
  });

  // Copy / edge
  it('should read back each note when it names another decision', () => {
    const items = [{ id: 'Q1', pick: 'A', note: 'see, D3 B' }, { id: 'D3', pick: 'B', note: 'like; Q1 A' }, { id: 'D4', pick: 'A', note: '"x"' }];
    const text = answerLine(items);
    assert.equal(text, 'Q1 A: "see, D3 B", D3 B: "like; Q1 A", D4 A: "\\"x\\""');
    assert.deepEqual(line(text).answers.map(({ clear, ...rest }) => rest), items);
  });
});

describe('a note with no option picked', () => {
  const [q] = parseQuestions(Q1), ds = parseDecisions(D3), file = () => { const f = join(folder(), 'answers.md'); writeFileSync(f, ''); return f; };

  // Save / edge
  it('should stay a note when it starts with the letter of an option', () => {
    for (const note of ['B is ugly, use green', 'B: too small', '?: B', 'both']) {
      const { answers, errors } = parseLine(answerLine([{ id: 'D3', pick: '', note }, { id: 'Q1', pick: '', note }]), [q], ds), at = file();
      assert.deepEqual([errors, answers.map(a => [a.pick, a.note, a.clear])], [[], [['', note, false], ['', note, false]]], note);
      saveAnswers(at, answers, T1);
      const saved = [readAnswers(read(at), [q]).get('Q1'), readAnswers(read(decidedFile(at)), ds, 'D').get('D3')];
      assert.deepEqual(saved.map(a => [a.pick, a.note]), [['', note], ['', note]], note);
    }
  });

  // Old / edge
  it('should be saved with no mark when it cannot be read as an option', () => {
    const at = file();
    saveAnswers(at, parseLine('Q1 ?: I think both, D3 ?: neither', [q], ds).answers, T1);
    assert.equal(read(at), `A1: I think both\ntime: ${T1}\n`);
    assert.equal(read(decidedFile(at)), `D3: neither\ntime: ${T1}\n`);
  });

  // Save / fail
  it('should be refused when there are no words', () => {
    assert.deepEqual(parseLine('D3 ?', [q], ds).errors, ['D3 has no answer']);
    assert.deepEqual(parseLine('D3 ?:', [q], ds).errors, ['D3 has no answer']);
  });
});

describe('saving a decision', () => {
  // Save / happy
  it('should save the decision in its own file next to the answers when the line changes one', () => {
    const { run, at } = setup();
    const { code, out } = run('answers', '--line', 'Q1 A, D3 B: in one place');
    assert.equal(code, 0);
    assert.deepEqual([out.saved, out.decided, out.confirm], [[{ id: 'Q1', pick: 'A', note: '' }], [{ id: 'D3', pick: 'B', note: 'in one place' }], []]);
    assert.match(read(at('answers.md')), /^A1: A\ntime: \S+\n$/);
    assert.match(read(at('answers.decided.md')), /^D3: B: in one place\ntime: \S+\n$/);
  });

  // Save / happy
  it('should keep the older choice as was when the user changes it again', () => {
    const dir = folder(), file = join(dir, 'answers.md'), one = (pick, note = '') => [{ id: 'D3', pick, note, clear: true }];
    assert.deepEqual(saveAnswers(file, one('B'), T1), { saved: [], decided: [{ id: 'D3', pick: 'B', note: '' }] });
    assert.deepEqual(saveAnswers(file, one('A', 'back'), T2), { saved: [], decided: [{ id: 'D3', pick: 'A', note: 'back', was: 'B' }] });
    assert.equal(read(join(dir, 'answers.decided.md')), `D3: A: back\ntime: ${T2}\nwas: B (${T1})\n`);
    assert.equal(existsSync(file), false, 'a line with only decisions makes no answers.md');
    assert.deepEqual(readAnswers(read(join(dir, 'answers.decided.md')), doc().decisions, 'D'), new Map([['D3', { pick: 'A', note: 'back', time: T2, was: [{ text: 'B', time: T1 }] }]]));
  });

  // Save / edge
  it('should name the decided file after the answers file when the answers file has another name', () => {
    assert.deepEqual(['/x/answers.md', '/x/round.2.MD', '/x/notes'].map(decidedFile), ['/x/answers.decided.md', '/x/round.2.decided.md', '/x/notes.decided.md']);
    const { run, at } = setup();
    assert.equal(run('answers', '--line', 'D3 B', '--answers', at('mine.md')).code, 0);
    assert.match(read(at('mine.decided.md')), /^D3: B\n/);
  });

  // Save / edge
  it('should leave each kind of block alone when a note looks like one of the other kind', () => {
    const md = mergeAnswers('A1: A\ntime: x\nD3: B\n', [{ id: 'Q1', pick: 'B', note: '', clear: true }], T1).md;
    assert.equal(md, `A1: B\ntime: ${T1}\nwas: A (x)\nD3: B\n`);
    const d = mergeAnswers('', [{ id: 'D3', pick: 'B', note: 'a\nD4: A\nA1: B', clear: true }], T1, 'D').md;
    assert.equal(d, `D3: B: a\n  D4: A\n  A1: B\ntime: ${T1}\n`);
    assert.deepEqual([...readAnswers(d, doc().decisions, 'D').keys()], ['D3']);
  });

  // Save / fail
  it('should write no file when one decision in the line is not in the file', () => {
    const { run, dir } = setup();
    assert.deepEqual(run('answers', '--line', 'Q1 A, D9 B'), { code: 1, out: { ok: false, errors: ['D9 is not a decision in this file'] } });
    assert.deepEqual(readdirSync(dir), ['q.md']);
  });

  // Save / fail
  it('should change neither file when the decided file cannot be written', () => {
    const { run, at, dir } = setup(MD, { 'answers.md': 'A1: B\ntime: x\n' });
    mkdirSync(at('answers.decided.md'));
    const { code } = run('answers', '--line', 'Q1 A, D3 B');
    assert.equal(code, 1);
    assert.equal(read(at('answers.md')), 'A1: B\ntime: x\n');
    assert.deepEqual(readdirSync(dir).sort(), ['answers.decided.md', 'answers.md', 'q.md'], 'no temp file and no lock is left');
  });

  // Save / edge
  it('should ask to confirm when the words after a decision are not clear', () => {
    const { run } = setup();
    assert.deepEqual(run('answers', '--line', 'D3 B because it is one place').out.confirm, ['D3']);
  });
});

describe('the translated copy of a decision', () => {
  const copy = (from, to) => sameShape(doc(), doc(MD.replace(from, to)));

  // Parse / happy
  it('should pass when the copy has the same decisions, letters and choices', () => {
    assert.deepEqual(copy('Where does a change go?', 'ที่เก็บ?'), []);
  });

  // Parse / fail
  it('should name the difference when the copy leaves out or changes a part', () => {
    assert.deepEqual(copy(D4, ''), ['the copy has decisions D3 but the source has D3, D4']);
    assert.deepEqual(copy(D3, ''), ['the copy has decisions D4 but the source has D3, D4']);
    assert.deepEqual(copy('(B) answers.md\n', ''), ['D3: the copy has options A but the source has A, B']);
    assert.deepEqual(copy('decided: A, older', 'decided: B, older'), ['D3: the copy decides B but the source decides A']);
    assert.deepEqual(copy('older readers would break', ''), ['D3: the copy has no reason']);
    assert.deepEqual(copy('source: rules/flags.md\n', ''), ['D4: the copy has no source']);
    assert.deepEqual(copy('  ◆ like the others\n', ''), ['D4 (A): the copy has 0 details but the source has 1']);
    assert.deepEqual(copy('  + known\n', ''), ['D4 (A): the copy has 0 pros but the source has 1']);
    assert.deepEqual(sameShape(doc(), doc(MD.replace('brief: The work.', ''))), ['the copy has no brief']);
    assert.deepEqual(sameShape(doc(), doc(`brief: b\n${Q1}`)), ['the copy has decisions (none) but the source has D3, D4']);
    assert.deepEqual(sameShape(doc(`brief: b\n${Q1}`), doc()), ['the copy has decisions D3, D4 but the source has (none)']);
  });
});

describe('check command with decisions', () => {
  // Save / happy
  it('should save the decision when the line comes from stdin', () => {
    const { at } = setup();
    const { code, out } = main(['answers', at('q.md'), '--line', '-'], { env: EN, stdin: () => 'D3 B: "x, D4 A"' });
    assert.equal(code, 0);
    assert.deepEqual(out.decided, [{ id: 'D3', pick: 'B', note: 'x, D4 A' }]);
  });

  // Parse / happy
  it('should count the decisions when the file has some', () => {
    assert.deepEqual(setup().run('check'), { code: 0, out: { ok: true, questions: 1, decisions: 2 } });
  });

  // Parse / edge
  it('should stop with twice-used ids when an answer is saved for a file with two equal decisions', () => {
    const twice = setup(`brief: b\n${Q1}${D3}${D3}`);
    assert.deepEqual(twice.run('answers', '--line', 'D3 B'), { code: 1, out: { ok: false, errors: ['D3 is there twice'] } });
    assert.deepEqual(checkAnswerable(doc('brief: b\nD1: t\n(A) a\n(A) b\n')), ['D1 (A) is there twice']);
  });
});
