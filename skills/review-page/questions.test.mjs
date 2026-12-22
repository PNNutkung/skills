// The question rules: read Markdown and JSON, check them, compare a translated copy with its source (ADR 0033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswerable, checkQuestions, readQuestions, sameShape } from './questions.mjs';

const option = (letter, over = {}) => ({ letter, text: `option ${letter}`, pros: ['fast'], cons: ['big'], ...over });
const question = (id, over = {}) => ({
  id, title: `Title ${id}`, source: 'ticket line 3', context: 'a fact', doing: 'build it', why: 'it blocks', gain: 'a page',
  recommended: 'A', reason: 'it is fast', options: [option('A'), option('B')], ...over,
});
const doc = (...questions) => ({ brief: 'The work.', questions, errors: [] });
const json = value => readQuestions(JSON.stringify(value), 'json');
const messageOf = text => { try { JSON.parse(text); return ''; } catch (e) { return e.message; } };

const MD = [
  '# Round 1', '', 'brief: Build the **page**.', 'Why: nobody can answer.', '', '- link: https://x.test/1', '',
  'Q1: Which store?', 'source: ticket line 3', 'context: two exist', 'doing: pick one', 'why: it blocks', 'gain: a store',
  '(A) files', '  + simple', '  + no server', '  - slow', '(B) a database', '  + fast', '  - heavy', '  - costs money',
  'recommended: A, it is simple', '',
  'Q2: Which name?',
].join('\n');
const MD_QUESTIONS = [
  {
    id: 'Q1', title: 'Which store?', source: 'ticket line 3', context: 'two exist', doing: 'pick one', why: 'it blocks', gain: 'a store',
    recommended: 'A', reason: 'it is simple',
    options: [{ letter: 'A', text: 'files', pros: ['simple', 'no server'], cons: ['slow'] }, { letter: 'B', text: 'a database', pros: ['fast'], cons: ['heavy', 'costs money'] }],
  },
  { id: 'Q2', title: 'Which name?', source: '', context: '', doing: '', why: '', gain: '', recommended: '', reason: '', options: [] },
];

describe('reading questions as Markdown', () => {
  // Brief / happy
  it('should read the brief over several lines and the source of each question when the Markdown has them', () => {
    assert.deepEqual(readQuestions(MD, 'md'), {
      brief: 'Build the **page**.\nWhy: nobody can answer.\n\n- link: https://x.test/1', questions: MD_QUESTIONS, errors: [],
    });
  });

  // Brief / edge
  it('should read the same questions when the lines end in CRLF', () => {
    assert.deepEqual(readQuestions(MD.replaceAll('\n', '\r\n'), 'md'), readQuestions(MD, 'md'));
    assert.equal(readQuestions(MD.replaceAll('\n', '\r\n'), 'md').questions[0].source, 'ticket line 3');
  });

  // Brief / edge
  it('should read the brief when its text starts on the line after the word brief', () => {
    assert.equal(readQuestions('brief:\n\n  The work.  \n\nQ1: x', 'md').brief, 'The work.');
  });

  // Brief / fail
  it('should give an empty brief when no brief line stands before the first question', () => {
    assert.equal(readQuestions('intro text\n\nQ1: x\nsource: y', 'md').brief, '');
    const late = readQuestions('Q1: x\nbrief: too late\nsource: y', 'md');
    assert.equal(late.brief, '');
    assert.equal(late.questions[0].source, 'y');
  });

  // Brief / edge
  it('should give no brief and no question when the text is empty', () => {
    assert.deepEqual(readQuestions('', 'md'), { brief: '', questions: [], errors: [] });
  });
});

describe('reading questions as JSON', () => {
  // Json / happy
  it('should give the same document when the same questions are JSON', () => {
    const md = readQuestions(MD, 'md');
    assert.deepEqual(json({ brief: md.brief, questions: MD_QUESTIONS }), md);
  });

  // Json / edge
  it('should read missing text keys as empty text when a JSON question leaves them out', () => {
    assert.deepEqual(json({ questions: [{ options: [{ pros: [], cons: [] }] }] }), {
      brief: '', errors: [],
      questions: [{ id: '', title: '', source: '', context: '', doing: '', why: '', gain: '', recommended: '', reason: '', options: [{ letter: '', text: '', pros: [], cons: [] }] }],
    });
  });

  // Json / fail
  it('should give only the parse error when the text is not JSON', () => {
    for (const text of ['{ "brief": ', '', 'Q1: x']) {
      assert.deepEqual(readQuestions(text, 'json'), { brief: '', questions: [], errors: [`not valid JSON: ${messageOf(text)}`] });
    }
  });

  // Json / fail
  it('should name the wrong shape when the top level or the questions have the wrong type', () => {
    for (const top of [[], null, 1, 'x', true]) assert.deepEqual(json(top).errors, ['the JSON must be an object with brief and questions'], JSON.stringify(top));
    for (const questions of [{}, 'x', null, 1]) assert.deepEqual(json({ brief: 'b', questions }).errors, ['questions must be a list'], JSON.stringify(questions));
  });

  // Json / fail
  it('should name each unknown key with its place when the JSON has one', () => {
    assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { titel: 'x' })] }).errors, ['Q1: unknown key "titel"']);
    assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { options: [option('A', { pro: 'x' }), option('B')] })] }).errors, ['Q1 (A): unknown key "pro"']);
    assert.deepEqual(json({ brief: 'b', extra: 1, questions: [question('Q1', { a: 1 }), question('Q2', { b: 1 })] }).errors,
      ['unknown key "extra"', 'Q1: unknown key "a"', 'Q2: unknown key "b"']);
  });

  // Json / edge
  it('should call a key unknown when it is a name every JavaScript object has', () => {
    assert.deepEqual(readQuestions('{"brief":"b","questions":[],"constructor":"x"}', 'json').errors, ['unknown key "constructor"']);
    assert.deepEqual(readQuestions('{"brief":"b","questions":[],"__proto__":"x"}', 'json').errors, ['unknown key "__proto__"']);
  });

  // Json / fail
  it('should name the text key when its value is not text', () => {
    for (const bad of [1, null, [], {}, true]) assert.deepEqual(json({ brief: bad, questions: [] }).errors, ['brief must be text'], JSON.stringify(bad));
    for (const key of ['title', 'source', 'context', 'doing', 'why', 'gain', 'recommended', 'reason']) {
      assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { [key]: 5 })] }).errors, [`Q1: ${key} must be text`]);
    }
    assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { options: [option('A', { text: 5 }), option('B')] })] }).errors, ['Q1 (A): text must be text']);
  });

  // Json / fail
  it('should name the list when pros, cons or options is not a list of the right things', () => {
    for (const bad of ['fast', [1], ['ok', null], {}]) {
      for (const key of ['pros', 'cons']) {
        assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { options: [option('A', { [key]: bad }), option('B')] })] }).errors,
          [`Q1 (A): ${key} must be a list of texts`], JSON.stringify(bad));
      }
    }
    for (const bad of ['A', {}, null]) assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { options: bad })] }).errors, ['Q1: options must be a list'], JSON.stringify(bad));
  });

  // Json / fail
  it('should count from one when a question or an option is not an object', () => {
    for (const bad of ['x', null, 3, []]) {
      assert.deepEqual(json({ brief: 'b', questions: [question('Q1'), bad] }).errors, ['question 2 must be an object'], JSON.stringify(bad));
      assert.deepEqual(json({ brief: 'b', questions: [question('Q1', { options: [bad, option('B')] })] }).errors, ['Q1: option 1 must be an object'], JSON.stringify(bad));
    }
  });

  // Json / edge
  it('should name the question by its place when it has no usable id', () => {
    assert.deepEqual(json({ brief: 'b', questions: [question('Q1'), question('', { x: 1 })] }).errors, ['question 2: unknown key "x"']);
    assert.deepEqual(json({ brief: 'b', questions: [question('Q1'), question(7)] }).errors, ['question 2: id must be text']);
  });
});

describe('checking questions', () => {
  // Commands / happy
  it('should give no error when every question is complete', () => {
    assert.deepEqual(checkQuestions(doc(question('Q1'), question('Q12'))), []);
  });

  // Commands / edge
  it('should give no error when only the context is missing', () => {
    assert.deepEqual(checkQuestions(doc(question('Q1', { context: '' }))), []);
  });

  // Brief / fail
  it('should ask for the brief and for a question when the file has neither', () => {
    const brief = 'brief is missing: say what the work is, why, and link the ticket or the request';
    assert.deepEqual(checkQuestions({ brief: '', questions: [], errors: [] }), [brief, 'no question found: write Q1: <question>']);
    assert.deepEqual(checkQuestions({ brief: '', questions: [question('Q1')], errors: [] }), [brief]);
    assert.deepEqual(checkQuestions({ brief: 'The work.', questions: [], errors: [] }), ['no question found: write Q1: <question>']);
  });

  // Brief / fail
  it('should name the question when its source is missing', () => {
    assert.deepEqual(checkQuestions(doc(question('Q1'), question('Q2', { source: '' }))), ['Q2 needs source: where the question comes from']);
  });

  // Commands / fail
  it('should list every missing part in order when a question has only an id', () => {
    const empty = { id: 'Q1', title: '', source: '', context: '', doing: '', why: '', gain: '', recommended: '', reason: '', options: [] };
    assert.deepEqual(checkQuestions(doc(empty)), [
      'Q1 needs a title', 'Q1 needs source: where the question comes from', 'Q1 needs doing: what we will do',
      'Q1 needs why: why this must be decided now', 'Q1 needs gain: what the user gets once it is answered',
      'Q1 needs at least two options', 'Q1 needs recommended: <letter>, <why this option>',
    ]);
  });

  // Commands / fail
  it('should name only the missing part when one part of a question is missing', () => {
    const cases = [
      [{ title: '' }, 'Q1 needs a title'],
      [{ doing: '' }, 'Q1 needs doing: what we will do'],
      [{ why: '' }, 'Q1 needs why: why this must be decided now'],
      [{ gain: '' }, 'Q1 needs gain: what the user gets once it is answered'],
      [{ options: [option('A')] }, 'Q1 needs at least two options'],
      [{ options: [option('A'), option('B', { text: '' })] }, 'Q1 (B) needs a text'],
      [{ options: [option('A'), option('B', { pros: [] })] }, 'Q1 (B) needs at least one pro and one con'],
      [{ options: [option('A'), option('B', { cons: [] })] }, 'Q1 (B) needs at least one pro and one con'],
      [{ recommended: '' }, 'Q1 needs recommended: <letter>, <why this option>'],
      [{ reason: '' }, 'Q1 needs recommended: <letter>, <why this option>'],
      [{ recommended: 'C' }, 'Q1 recommends C, which is not an option'],
    ];
    for (const [over, error] of cases) assert.deepEqual(checkQuestions(doc(question('Q1', over))), [error], JSON.stringify(over));
  });

  // Commands / fail
  it('should name the id or the letter when it is wrong or used twice', () => {
    for (const id of ['x', '', 'q1', 'Q', 'Q1a', 'AQ1']) assert.deepEqual(checkQuestions(doc(question(id))), [`question id "${id}" must be Q<number>`]);
    assert.deepEqual(checkQuestions(doc(question('Q1'), question('Q1'))), ['Q1 is there twice']);
    for (const letter of ['b', '', 'BC', '1']) {
      assert.deepEqual(checkQuestions(doc(question('Q1', { options: [option('A'), option(letter)] }))), [`Q1 option letter "${letter}" must be one letter A to Z`]);
    }
    assert.deepEqual(checkQuestions(doc(question('Q1', { options: [option('A'), option('B'), option('A')] }))), ['Q1 (A) is there twice']);
  });

  // Commands / edge
  it('should accept the option letters when they are the first and the last of the alphabet', () => {
    assert.deepEqual(checkQuestions(doc(question('Q1', { options: [option('A'), option('Z')], recommended: 'Z' }))), []);
  });

  // Json / fail
  it('should give only the reading errors when the file could not be read', () => {
    assert.deepEqual(checkQuestions({ brief: '', questions: [], errors: ['unknown key "x"', 'brief must be text'] }), ['unknown key "x"', 'brief must be text']);
  });

  // Commands / edge
  it('should list the errors question by question when two questions are wrong', () => {
    assert.deepEqual(checkQuestions(doc(question('Q1', { gain: '' }), question('Q2', { title: '' }))),
      ['Q1 needs gain: what the user gets once it is answered', 'Q2 needs a title']);
  });
});

describe('comparing a translated copy', () => {
  // Lang / happy
  it('should give no error when only the words of the copy differ', () => {
    const copy = { brief: 'งาน', errors: [], questions: [question('Q1', { title: 'อะไร', reason: 'เร็ว', options: [option('A', { text: 'ก' }), option('B', { text: 'ข' })] })] };
    assert.deepEqual(sameShape(doc(question('Q1')), copy), []);
  });

  // Lang / fail
  it('should name both lists of questions when the copy has other questions', () => {
    const source = doc(question('Q1'), question('Q2'));
    assert.deepEqual(sameShape(source, doc(question('Q1'), question('Q3'))), ['the copy has questions Q1, Q3 but the source has Q1, Q2']);
    assert.deepEqual(sameShape(source, doc(question('Q1'))), ['the copy has questions Q1 but the source has Q1, Q2']);
  });

  // Lang / edge
  it('should name both lists of questions when the copy has them in another order', () => {
    assert.deepEqual(sameShape(doc(question('Q1'), question('Q2')), doc(question('Q2'), question('Q1'))),
      ['the copy has questions Q2, Q1 but the source has Q1, Q2']);
  });

  // Lang / fail
  it('should name the question when its options or its recommended letter differ in the copy', () => {
    const source = doc(question('Q1'), question('Q2'));
    assert.deepEqual(sameShape(source, doc(question('Q1', { options: [option('A'), option('C')] }), question('Q2'))),
      ['Q1: the copy has options A, C but the source has A, B']);
    assert.deepEqual(sameShape(source, doc(question('Q1'), question('Q2', { recommended: 'B' }))), ['Q2: the copy recommends B but the source recommends A']);
    assert.deepEqual(sameShape(source, doc(question('Q1', { options: [option('B')], recommended: 'B' }), question('Q2'))),
      ['Q1: the copy has options B but the source has A, B', 'Q1: the copy recommends B but the source recommends A']);
  });
});

describe('parts of a copy', () => {
  // Lang / fail
  it('should name each part the source has when the copy leaves it out', () => {
    const empty = question('Q1', { title: ' ', source: '', context: '', doing: '', why: '', gain: '', reason: '', options: [option('A', { text: '', pros: [' '] }), option('B', { cons: ['big', 'slow'] })] });
    assert.deepEqual(sameShape(doc(question('Q1')), doc(empty)), [
      ...['title', 'source', 'context', 'doing', 'why', 'gain', 'reason'].map(k => `Q1: the copy has no ${k}`),
      'Q1 (A): the copy has no text', 'Q1 (A): the copy has 0 pros but the source has 1', 'Q1 (B): the copy has 2 cons but the source has 1']);
    assert.deepEqual(sameShape(doc(question('Q1')), { ...doc(question('Q1')), brief: '' }), ['the copy has no brief']);
  });

  // Lang / edge
  it('should ask for no part when the source does not have it either', () => {
    const bare = question('Q1', { title: '', source: '', context: '', doing: '', why: '', gain: '', reason: '', options: [option('A', { text: '', pros: [], cons: [] })] });
    assert.deepEqual(sameShape({ ...doc(bare), brief: '' }, { ...doc(bare), brief: '' }), []);
  });
});

describe('blank list entries', () => {
  // Json / fail
  it('should ask for a pro and a con when every entry is blank', () => {
    const need = 'Q1 (A) needs at least one pro and one con';
    for (const over of [{ pros: [''] }, { cons: ['  '] }]) assert.deepEqual(checkQuestions(doc(question('Q1', { options: [option('A', over), option('B')] }))), [need]);
  });
});

describe('lists in JSON', () => {
  // Json / edge
  it('should read a list with a wrong entry as empty when it names the error', () => {
    const got = json({ questions: [{ id: 'Q1', options: [{ letter: 'A', pros: [1], cons: 'x' }] }] });
    assert.deepEqual([got.questions[0].options[0].pros, got.questions[0].options[0].cons, got.errors.length], [[], [], 2]);
  });
});

describe('question file of a page that was sent', () => {
  // OldFiles / happy
  it('should give no error when a question has only its id and letters', () => {
    assert.deepEqual(checkAnswerable(readQuestions('Q1: x\n(A) a\n(B) b\nQ2: y\n', 'md')), []);
  });

  // Save / fail
  it('should name what makes an answer unclear when an id or a letter is there twice or nothing is asked', () => {
    assert.deepEqual(checkAnswerable(doc(question('Q1', { options: [option('A'), option('A')] }), question('Q2'), question('Q2'))), ['Q2 is there twice', 'Q1 (A) is there twice']);
    assert.deepEqual(checkAnswerable(doc()), ['no question found: write Q1: <question>']);
    assert.deepEqual(checkAnswerable(readQuestions('[]', 'json')), checkQuestions(readQuestions('[]', 'json')));
  });
});
