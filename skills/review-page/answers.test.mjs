// The answers: read a pasted line, read and merge answers.md, save it under a lock (ADR 0033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, lutimesSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { clearOld, isOld, mergeAnswers, parseLine, readAnswers, saveAnswers } from './answers.mjs';
import { answerLine } from './page.mjs';

const T1 = '2026-12-20T10:00:00.000Z', T2 = '2026-12-21T10:00:00.000Z', T3 = '2026-12-22T10:00:00.000Z';
const QUESTIONS = ['Q1', 'Q2', 'Q3', 'Q4', 'Q10'].map(id => ({
  id, title: id, source: 's', context: '', doing: 'd', why: 'w', gain: 'g', recommended: 'A', reason: 'r',
  options: ['A', 'B'].map(letter => ({ letter, text: letter, pros: ['p'], cons: ['c'] })),
}));
const read = line => parseLine(line, QUESTIONS);
const clear = (id, pick, note = '') => ({ id, pick, note, clear: true });
const unclear = (id, pick, note) => ({ id, pick, note, clear: false });
const good = (...answers) => ({ answers, errors: [] });
const bad = (...errors) => ({ answers: [], errors });
const folder = () => mkdtempSync(join(tmpdir(), 'answers-'));

describe('reading an answer line', () => {
  // Save / happy
  it('should read each letter and keep each note word for word when the line has several answers', () => {
    assert.deepEqual(read('Q1 A, Q2 B: my note, with comma'), good(clear('Q1', 'A'), clear('Q2', 'B', 'my note, with comma')));
    assert.deepEqual(read('Q2 B:   two  spaces: and a colon  '), good(clear('Q2', 'B', 'two  spaces: and a colon')));
  });

  // Save / edge
  it('should split the answers when a semicolon or a newline stands between them', () => {
    const want = good(clear('Q1', 'A'), clear('Q2', 'B', 'x'), clear('Q3', 'A'));
    for (const line of ['Q1 A; Q2 B: x; Q3 A', 'Q1 A\nQ2 B: x\nQ3 A', '  Q1 A ,Q2 B: x ;  Q3 A  ', 'Q1 A\n  Q2 B: x,Q3 A']) assert.deepEqual(read(line), want, JSON.stringify(line));
  });

  // Save / edge
  it('should read the id and the option letter when they are lower case', () => {
    assert.deepEqual(read('q1 a, q10 b: note'), good(clear('Q1', 'A'), clear('Q10', 'B', 'note')));
  });

  // Save / edge
  it('should give an empty note when nothing follows the colon', () => {
    assert.deepEqual(read('Q1 A:'), good(clear('Q1', 'A')));
  });

  // Save / edge
  it('should not start a new answer when a note names a question in the middle of a sentence', () => {
    assert.deepEqual(read('Q1 A: same as Q2 B'), good(clear('Q1', 'A', 'same as Q2 B')));
    assert.deepEqual(read('Q1 A: Q2 B comes later'), good(clear('Q1', 'A', 'Q2 B comes later')));
  });

  // Save / happy
  it('should read a quoted note without its quotes when the note holds another answer', () => {
    assert.deepEqual(read('Q2 B: "see, Q3 A"'), good(clear('Q2', 'B', 'see, Q3 A')));
    assert.deepEqual(read('Q1 A, Q2 B: "say \\"hi\\"; Q3 A", Q4 A'), good(clear('Q1', 'A'), clear('Q2', 'B', 'say "hi"; Q3 A'), clear('Q4', 'A')));
  });

  // Save / edge
  it('should keep the quotes of a note when no other answer is inside them', () => {
    assert.deepEqual(read('Q1 A: "fine", Q2 B: "ok"'), good(clear('Q1', 'A', '"fine"'), clear('Q2', 'B', '"ok"')));
    assert.deepEqual(read('Q1 A: "fine" he said'), good(clear('Q1', 'A', '"fine" he said')));
  });

  // Save / happy
  it('should read back what the page copies when a note holds text that looks like an answer', () => {
    const items = [{ id: 'Q1', pick: 'A', note: 'see, Q3 A' }, { id: 'Q2', pick: 'B', note: 'plain, text' }, { id: 'Q4', pick: '', note: 'maybe' }];
    assert.deepEqual(read(answerLine(items)), good(clear('Q1', 'A', 'see, Q3 A'), clear('Q2', 'B', 'plain, text'), unclear('Q4', '', 'maybe')));
  });

  // Words / happy
  it('should keep the words with no letter when the answer names no option', () => {
    for (const [line, note] of [['Q4 both of them', 'both of them'], ['Q4: both', 'both'], ['Q4 ?: maybe', 'maybe'], ['Q4 I think both', 'I think both'], ['Q4 ทั้งคู่', 'ทั้งคู่']]) {
      assert.deepEqual(read(line), good(unclear('Q4', '', note)), line);
    }
  });

  // Words / edge
  it('should pick the letter and ask to confirm when words follow it with no colon', () => {
    assert.deepEqual(read('Q10 A * more'), good(unclear('Q10', 'A', '* more')));
    assert.deepEqual(read('Q1 B but later, Q2 A'), good(unclear('Q1', 'B', 'but later'), clear('Q2', 'A')));
  });

  // Words / edge
  it('should read words when a lower-case letter is a word or is no option', () => {
    assert.deepEqual(read('Q1 a mix of both'), good(unclear('Q1', '', 'a mix of both')));
    assert.deepEqual(read('Q1 d'), good(unclear('Q1', '', 'd')));
    assert.deepEqual(read('Q1 Bananas'), good(unclear('Q1', '', 'Bananas')));
  });

  // Save / fail
  it('should say that there is no answer when the line has no question number', () => {
    for (const line of ['', '  \n ', 'looks good', 'Q A']) assert.deepEqual(read(line), bad('no answer found: write a line such as Q1 A, Q2 B: note'), JSON.stringify(line));
  });

  // Save / fail
  it('should read nothing and name the question when it is there twice in one line', () => {
    assert.deepEqual(read('Q1 A, Q2 A, Q1 B'), bad('Q1 is there twice in the line'));
    assert.deepEqual(read('Q1 A, q1 A'), bad('Q1 is there twice in the line'));
  });

  // Words / fail
  it('should read nothing and name the error when a question or an option is unknown', () => {
    assert.deepEqual(read('Q1 A, Q9 A'), bad('Q9 is not a question in this file'));
    assert.deepEqual(read('Q1 D'), bad('Q1 has no option D (A, B)'));
    assert.deepEqual(read('Q2 A, Q1 D: note'), bad('Q1 has no option D (A, B)'));
  });

  // Save / fail
  it('should name the question when nothing follows it', () => {
    for (const line of ['Q1', 'Q1 ?', 'Q1:', ' Q1  ']) assert.deepEqual(read(line), bad('Q1 has no answer'), line);
  });

  // Save / fail
  it('should refuse a range when one answer is given for several questions', () => {
    for (const range of ['Q1-Q3 A', 'Q1-3 A', 'Q1–Q3 A', 'Q1–3 A']) assert.deepEqual(read(range), bad(`a range is not read, write each question: "${range}"`));
    assert.deepEqual(read('Q4 A,  Q1-Q3 B: note , Q10 A'), bad('a range is not read, write each question: "Q1-Q3 B: note"'));
  });

  // Save / fail
  it('should name the text when it stands before the first answer', () => {
    assert.deepEqual(read('ok, Q1 A'), bad('text before the first answer: "ok"'));
  });

  // Save / fail
  it('should list all errors in order when a line has several', () => {
    assert.deepEqual(read('ok, Q9 A, Q1 D, Q2, Q3 A, Q3 B, Q10-Q11 A'), bad(
      'text before the first answer: "ok"', 'Q9 is not a question in this file', 'Q1 has no option D (A, B)', 'Q2 has no answer',
      'Q3 is there twice in the line', 'a range is not read, write each question: "Q10-Q11 A"',
    ));
  });
});

describe('reading saved answers', () => {
  // Save / happy
  it('should give the letter, the note and the time of each answer when the file has them', () => {
    assert.deepEqual([...readAnswers(`# Answers\n\nA1: A\ntime: ${T1}\n\nA4: B: a note: yes\ntime: ${T2}\n`, QUESTIONS)], [
      ['Q1', { pick: 'A', note: '', time: T1, was: [] }], ['Q4', { pick: 'B', note: 'a note: yes', time: T2, was: [] }],
    ]);
  });

  // Change / happy
  it('should give the earlier answers with the newest first when the block has was lines', () => {
    assert.deepEqual(readAnswers(`A1: B\ntime: ${T3}\nwas: A: see (this) (${T2})\nwas: both (${T1})\n`, QUESTIONS).get('Q1'), {
      pick: 'B', note: '', time: T3, was: [{ text: 'A: see (this)', time: T2 }, { text: 'both', time: T1 }],
    });
  });

  // Change / edge
  it('should give an empty time when an earlier answer has none', () => {
    assert.deepEqual(readAnswers(`A1: B\ntime: ${T3}\nwas: A: note\n`, QUESTIONS).get('Q1').was, [{ text: 'A: note', time: '' }]);
  });

  // Words / happy
  it('should give no letter when the saved answer is words', () => {
    assert.deepEqual(readAnswers(`A4: both of them\ntime: ${T1}\n`, QUESTIONS).get('Q4'), { pick: '', note: 'both of them', time: T1, was: [] });
  });

  // Save / edge
  it('should join the lines of a note when it goes on over indented lines', () => {
    const md = `A1: A: one\n  two\n    three\ntime: ${T1}\n`;
    const want = { pick: 'A', note: 'one\ntwo\n  three', time: T1, was: [] };
    assert.deepEqual(readAnswers(md, QUESTIONS).get('Q1'), want);
    assert.deepEqual(readAnswers(md.replaceAll('\n', '\r\n'), QUESTIONS).get('Q1'), want);
  });

  // Save / edge
  it('should keep the first block and an empty time when an id is there twice with no time', () => {
    assert.deepEqual([...readAnswers('A1: A\n\nA1: B\n', QUESTIONS)], [['Q1', { pick: 'A', note: '', time: '', was: [] }]]);
  });

  // Save / edge
  it('should still give an answer when its question is not in the file', () => {
    const map = readAnswers(`A77: C\ntime: ${T1}\n\nA78: D: note\n\nA79: words here\n`, QUESTIONS);
    assert.deepEqual([...map], [
      ['Q77', { pick: 'C', note: '', time: T1, was: [] }], ['Q78', { pick: 'D', note: 'note', time: '', was: [] }], ['Q79', { pick: '', note: 'words here', time: '', was: [] }],
    ]);
  });

  // Save / fail
  it('should give no answer when the text has no answer block', () => {
    for (const md of ['', '# Answers\n\nsome text\n', `time: ${T1}\n`]) assert.deepEqual([...readAnswers(md, QUESTIONS)], []);
  });
});

describe('merging answers', () => {
  // Save / happy
  it('should write one block per answer when the file is empty', () => {
    assert.deepEqual(mergeAnswers('', [clear('Q1', 'A'), clear('Q2', 'B', 'note'), unclear('Q4', '', 'both of them')], T1), {
      md: `A1: A\ntime: ${T1}\n\nA2: B: note\ntime: ${T1}\n\nA4: both of them\ntime: ${T1}\n`,
      saved: [{ id: 'Q1', pick: 'A', note: '' }, { id: 'Q2', pick: 'B', note: 'note' }, { id: 'Q4', pick: '', note: 'both of them' }],
    });
  });

  // Save / edge
  it('should keep the other text byte for byte when it adds an answer', () => {
    const old = `# Answers\n\nmy   text \n\nA1: A\ntime: ${T1}`;
    for (const md of [old, `${old}\n`]) assert.equal(mergeAnswers(md, [clear('Q2', 'B')], T2).md, `${old}\n\nA2: B\ntime: ${T2}\n`);
  });

  // Change / happy
  it('should put the old answer in a was line when a new answer replaces it', () => {
    const md = `# Top\n\nA1: A: old note\ntime: ${T1}\n\nA2: B\ntime: ${T1}\n\nend text\n`;
    assert.deepEqual(mergeAnswers(md, [clear('Q1', 'B')], T2), {
      md: `# Top\n\nA1: B\ntime: ${T2}\nwas: A: old note (${T1})\n\nA2: B\ntime: ${T1}\n\nend text\n`,
      saved: [{ id: 'Q1', pick: 'B', note: '', was: 'A: old note' }],
    });
  });

  // Change / happy
  it('should keep the newest old answer first when an answer changes twice', () => {
    const once = mergeAnswers(`A1: A\ntime: ${T1}\n`, [clear('Q1', 'B')], T2).md;
    assert.equal(mergeAnswers(once, [unclear('Q1', '', 'both')], T3).md, `A1: both\ntime: ${T3}\nwas: B (${T2})\nwas: A (${T1})\n`);
  });

  // Change / edge
  it('should write the was line with no time when the old answer had none', () => {
    assert.equal(mergeAnswers('A1: A\n', [clear('Q1', 'B')], T2).md, `A1: B\ntime: ${T2}\nwas: A\n`);
  });

  // Change / edge
  it('should put the old text on one line when it had several', () => {
    assert.equal(mergeAnswers(`A1: A: one\n  two\ntime: ${T1}\n`, [clear('Q1', 'B')], T2).md, `A1: B\ntime: ${T2}\nwas: A: one two (${T1})\n`);
  });

  // Change / fail
  it('should change nothing when the same answer comes again', () => {
    const md = `A1: A: note\ntime: ${T1}\nwas: B (${T1})\n\nA2: A\ntime: ${T1}\n`;
    assert.deepEqual(mergeAnswers(md, [clear('Q1', 'A', 'note')], T2), { md, saved: [{ id: 'Q1', pick: 'A', note: 'note' }] });
  });

  // Change / edge
  it('should count it as a change when only the note differs', () => {
    assert.deepEqual(mergeAnswers(`A1: A\ntime: ${T1}\n`, [clear('Q1', 'A', 'but later')], T2), {
      md: `A1: A: but later\ntime: ${T2}\nwas: A (${T1})\n`, saved: [{ id: 'Q1', pick: 'A', note: 'but later', was: 'A' }],
    });
  });

  // Save / edge
  it('should keep a line inside the note when it looks like a line of the file', () => {
    const note = 'one\nA5: x\ntime: x\nwas: x\n\nlast';
    const { md } = mergeAnswers('', [clear('Q1', 'B', note), clear('Q2', 'A')], T1);
    assert.ok(md.startsWith('A1: B: one\n  A5: x\n  time: x\n  was: x\n'), md);
    assert.deepEqual([...readAnswers(md, QUESTIONS)], [['Q1', { pick: 'B', note, time: T1, was: [] }], ['Q2', { pick: 'A', note: '', time: T1, was: [] }]]);
  });

  // Save / edge
  it('should not take another question when its number starts with the same digit', () => {
    const md = `A10: A\ntime: ${T1}\n`;
    assert.equal(mergeAnswers(md, [clear('Q1', 'B')], T2).md, `${md}\nA1: B\ntime: ${T2}\n`);
  });
});

describe('saving the answers file', () => {
  // Save / happy
  it('should make a private file and leave no other file when it is missing', () => {
    const dir = folder(), file = join(dir, 'answers.md');
    assert.deepEqual(saveAnswers(file, [clear('Q1', 'A')], T1), { saved: [{ id: 'Q1', pick: 'A', note: '' }] });
    assert.equal(readFileSync(file, 'utf8'), `A1: A\ntime: ${T1}\n`);
    assert.equal(statSync(file).mode & 0o777, 0o600);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // Change / happy
  it('should merge into the file when it is there', () => {
    const dir = folder(), file = join(dir, 'answers.md');
    writeFileSync(file, `A1: A\ntime: ${T1}\n`);
    assert.deepEqual(saveAnswers(file, [clear('Q1', 'B')], T2), { saved: [{ id: 'Q1', pick: 'B', note: '', was: 'A' }] });
    assert.equal(readFileSync(file, 'utf8'), `A1: B\ntime: ${T2}\nwas: A (${T1})\n`);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // Save / fail
  it('should change nothing and keep the lock when another session holds a fresh one', () => {
    for (const age of [0, 5]) {
      const dir = folder(), file = join(dir, 'answers.md'), lock = `${file}.lock`;
      writeFileSync(file, 'A1: A\n');
      writeFileSync(lock, '');
      const at = Date.now() / 1000 - age;
      utimesSync(lock, at, at);
      assert.deepEqual(saveAnswers(file, [clear('Q1', 'B')], T2, { waitMs: 20 }), { error: `another session is saving answers to ${file}: run the command again` });
      assert.equal(readFileSync(file, 'utf8'), 'A1: A\n');
      assert.deepEqual(readdirSync(dir).sort(), ['answers.md', 'answers.md.lock']);
    }
  });

  // Save / edge
  it('should save and remove the lock when the lock is older than ten seconds', () => {
    const dir = folder(), file = join(dir, 'answers.md'), lock = `${file}.lock`;
    writeFileSync(lock, '');
    const at = Date.now() / 1000 - 11;
    utimesSync(lock, at, at);
    assert.deepEqual(saveAnswers(file, [clear('Q1', 'B')], T2), { saved: [{ id: 'Q1', pick: 'B', note: '' }] });
    assert.equal(readFileSync(file, 'utf8'), `A1: B\ntime: ${T2}\n`);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });
});

const TWO_QUESTIONS = ['Q1', 'Q2'].map(id => ({ id, options: [{ letter: 'A' }, { letter: 'B' }] }));
describe('quotes in notes', () => {
  // Save / edge
  it('should keep both answers when a note starts with a quote and the next one ends with it', () => {
    const items = [{ id: 'Q1', pick: 'A', note: '" a' }, { id: 'Q2', pick: 'B', note: 'b"' }];
    const line = answerLine(items);
    assert.equal(line, 'Q1 A: "\\" a", Q2 B: b"');
    assert.deepEqual(parseLine(line, TWO_QUESTIONS), { answers: items.map(i => ({ ...i, clear: true })), errors: [] });
  });

  // Save / edge
  it('should keep the quotes of a saved note when it is read back', () => {
    const { md } = mergeAnswers('', [{ id: 'Q1', pick: 'A', note: '"see, Q3 A"' }], T1);
    assert.equal(md, `A1: A: "see, Q3 A"\ntime: ${T1}\n`);
    assert.equal(readAnswers(md, TWO_QUESTIONS).get('Q1').note, '"see, Q3 A"');
  });

  // Save / edge
  it('should drop a null character when the line holds one', () => {
    assert.deepEqual(parseLine('Q1 A: a\0\u0001b', TWO_QUESTIONS).answers, [{ id: 'Q1', pick: 'A', note: 'a\u0001b', clear: true }]);
  });

  // Words / edge
  it('should take the option when no option was picked and the note is one letter', () => {
    assert.deepEqual(parseLine('Q1 ?: A', TWO_QUESTIONS), { answers: [{ id: 'Q1', pick: 'A', note: '', clear: true }], errors: [] });
    assert.deepEqual(parseLine('Q1 ?: D', TWO_QUESTIONS), { answers: [], errors: ['Q1 has no option D (A, B)'] });
  });

  // Words / edge
  it('should read words when a dash after a space or a question mark starts them', () => {
    for (const note of ['- 2 servers', '?what is it']) assert.deepEqual(parseLine(`Q1 ${note}`, TWO_QUESTIONS).answers, [{ id: 'Q1', pick: '', note, clear: false }]);
  });
});

describe('line breaks inside a note', () => {
  // Save / fail
  it('should start no new answer when a note holds another kind of line break and looks like one', () => {
    for (const br of ['\r', '\r\n', '\u2028', '\u2029']) {
      const { md } = mergeAnswers('', [{ id: 'Q1', pick: 'A', note: `see${br}A2: B`, clear: true }], T1);
      assert.equal(md, `A1: A: see\n  A2: B\ntime: ${T1}\n`);
      assert.deepEqual([...readAnswers(md, TWO_QUESTIONS)], [['Q1', { pick: 'A', note: 'see\nA2: B', time: T1, was: [] }]]);
    }
  });

  // Save / edge
  it('should read the file when an answer in it already holds a line separator', () => {
    const md = `A1: A: one\u2028A2: two\ntime: ${T1}\nwas: B: x\u2028y (${T2})\n`;
    assert.deepEqual([...readAnswers(md, TWO_QUESTIONS)], [['Q1', { pick: 'A', note: 'one\u2028A2: two', time: T1, was: [{ text: 'B: x\u2028y', time: T2 }] }]]);
  });
});

describe('answer in words', () => {
  // Words / happy
  it('should save the words as the user wrote them when they start with an option letter', () => {
    const { answers } = parseLine('Q1 A and B together, Q2 B: my note', TWO_QUESTIONS);
    const { md, saved } = mergeAnswers('', answers, T1);
    assert.equal(md, `A1: A and B together\ntime: ${T1}\n\nA2: B: my note\ntime: ${T1}\n`);
    assert.deepEqual(saved, [{ id: 'Q1', pick: 'A', note: 'and B together' }, { id: 'Q2', pick: 'B', note: 'my note' }]);
    assert.equal(readAnswers(md, TWO_QUESTIONS).get('Q1').note, 'and B together');
  });

  // Save / edge
  it('should keep both answers when a quote inside a note opens after another colon', () => {
    const got = parseLine('Q1 A: name it: "Save, Q2 B: screen is 15"', TWO_QUESTIONS);
    assert.deepEqual(got, { answers: [{ id: 'Q1', pick: 'A', note: 'name it: "Save', clear: true }, { id: 'Q2', pick: 'B', note: 'screen is 15"', clear: true }], errors: [] });
  });
});

describe('sessions that save together', () => {
  const HERE = new URL('./answers.mjs', import.meta.url).href;
  /** Many processes save to one file at the same moment; an old lock is there first. -> [{ id, result }] */
  const together = (file, ids) => Promise.all(ids.map(id => new Promise((done, fail) => {
    const code = `import { saveAnswers } from ${JSON.stringify(HERE)};
      process.stdin.once('data', () => { console.log(JSON.stringify(saveAnswers(${JSON.stringify(file)}, [{ id: '${id}', pick: 'A', note: '', clear: true }], '${T1}'))); process.exit(); }); console.log('ready');`;
    const p = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['pipe', 'pipe', 'inherit'] });
    let out = '';
    p.stdout.on('data', d => { out += d; if (out === 'ready\n') { ready.push(p); if (ready.length === ids.length) for (const c of ready.splice(0)) c.stdin.write('go'); } });
    p.on('error', fail).on('close', () => done({ id, result: JSON.parse(out.split('\n')[1]) }));
  })));
  const ready = [];

  // Save / edge
  it('should have every answer it called saved in the file when sessions race for an old lock', async () => {
    for (let round = 0; round < 5; round++) {
      const file = join(folder(), 'answers.md'), old = Date.now() / 1000 - 60;
      writeFileSync(`${file}.lock`, '');
      utimesSync(`${file}.lock`, old, old);
      const results = await together(file, ['Q1', 'Q2', 'Q3', 'Q4']);
      const md = existsSync(file) ? readFileSync(file, 'utf8') : '';
      const saved = results.filter(r => r.result.saved).map(r => r.id);
      assert.deepEqual([...readAnswers(md, []).keys()].sort(), saved, JSON.stringify(results));
      assert.ok(results.every(r => r.result.saved || /run the command again$/.test(r.result.error)));
    }
  });

  // Save / edge
  it('should call a lock old only when it is there for more than ten seconds', () => {
    const lock = join(folder(), 'x.lock');
    assert.ok(!isOld(lock), 'gone');
    writeFileSync(lock, '');
    utimesSync(lock, 1000, 1000);
    assert.equal(isOld(lock, 1_010_000), false);
    assert.equal(isOld(lock, 1_010_001), true);
  });

  // Save / fail
  it('should leave a new lock where it is when another session made it while this one looked', () => {
    const dir = folder(), lock = join(dir, 'x.lock'), says = [true, false];
    writeFileSync(lock, 'theirs');
    const { ino } = lstatSync(lock);
    clearOld(lock, () => { assert.equal(readFileSync(lock, 'utf8'), 'theirs', 'never moved away'); return says.shift(); });
    assert.equal(lstatSync(lock).ino, ino);
    assert.deepEqual(says, [], 'it looks again when it is alone');
    assert.deepEqual(readdirSync(dir), ['x.lock']);
  });

  // Save / edge
  it('should let only one session remove an old lock when two of them see it', () => {
    const dir = folder(), lock = join(dir, 'x.lock');
    let looks = 0;
    writeFileSync(lock, 'dead');
    clearOld(lock, () => {
      if (++looks === 2) { clearOld(lock, () => true); assert.ok(existsSync(lock), 'the other session removed nothing'); }
      return true;
    });
    assert.deepEqual(readdirSync(dir), []);
  });

  // Save / fail
  it('should name the file to delete when a run died while it removed an old lock', () => {
    const dir = folder(), file = join(dir, 'answers.md'), lock = `${file}.lock`, save = () => saveAnswers(file, [clear('Q1', 'A')], T1, { waitMs: 20 });
    for (const f of [lock, `${lock}.clear`]) writeFileSync(f, '');
    utimesSync(lock, 1000, 1000);
    assert.deepEqual(save(), { error: `another session is saving answers to ${file}: run the command again` }, 'the other session still works');
    utimesSync(`${lock}.clear`, 1000, 1000);
    assert.deepEqual(save(), { error: `a run died while it removed an old lock: delete ${lock}.clear, then run the command again` });
    writeFileSync(lock, 'live');
    assert.deepEqual(save(), { error: `another session is saving answers to ${file}: run the command again` }, 'a new lock is of a live session');
    utimesSync(lock, 1000, 1000);
    assert.deepEqual(readdirSync(dir).sort(), ['answers.md.lock', 'answers.md.lock.clear']);
    rmSync(`${lock}.clear`);
    assert.equal(save().saved.length, 1);
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });

  // Save / fail
  it('should say why when it cannot write next to the lock', () => {
    assert.throws(() => clearOld(join(folder(), 'none', 'x.lock'), () => true), { code: 'ENOENT' });
  });

  // Save / fail
  it('should change nothing and not say saved when its lock is lost while it works', () => {
    for (const next of [null, 'theirs']) {
      const dir = folder(), file = join(dir, 'answers.md'), lock = `${file}.lock`;
      writeFileSync(file, 'A1: A\n');
      const slow = { * [Symbol.iterator]() { rmSync(lock); if (next) writeFileSync(lock, next); yield clear('Q1', 'B'); } };
      assert.deepEqual(saveAnswers(file, slow, T2), { error: `another session is saving answers to ${file}: run the command again` });
      assert.equal(readFileSync(file, 'utf8'), 'A1: A\n');
      assert.deepEqual(readdirSync(dir).sort(), next ? ['answers.md', 'answers.md.lock'] : ['answers.md']);
    }
  });

  // Save / edge
  it('should save when the old lock is a link to nothing', () => {
    const dir = folder(), file = join(dir, 'answers.md'), old = Date.now() / 1000 - 60;
    symlinkSync(join(dir, 'gone'), `${file}.lock`);
    lutimesSync(`${file}.lock`, old, old);
    assert.deepEqual(saveAnswers(file, [clear('Q1', 'B')], T2), { saved: [{ id: 'Q1', pick: 'B', note: '' }] });
    assert.deepEqual(readdirSync(dir), ['answers.md']);
  });
});
