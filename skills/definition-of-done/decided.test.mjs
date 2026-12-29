// Decisions made for the user (D<n>) in the DoD, the ADR and the plan, as pure functions (docs/adr/0049-decided-list.md).
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkAdr, checkAdrSources, parseAdr, parseBlocks, parseQuestions, renderAdr, toPlanDod, toRequirements } from './adr.mjs';
import { codeOf } from './approval.mjs';
import { decisionProblems, decisionsOf, quoteProblem } from './decided.mjs';
import { answerText, checkDod, exportPtdd, exportQa, renderMarkdown } from './dodcheck.mjs';
import { planOf } from './plan.mjs';

const T = '2026-12-29T10:00:00Z';
const QUESTIONS = `brief: The work.
Q1: Which look?
matters: looks
source: the ticket
(A) rows
  + small
  - plain
(B) a table
  + full
  - dense
recommended: A, easy to read
D3: Where does a change go?
source: skills/review-page/answers.mjs
(A) a file of its own
  ◆ **answers.decided.md** next to it
  + nothing breaks
  - one more file
(B) the file answers.md
decided: A, older readers would break
  ◆ five skills read it
time: t
D4: Which default?
(A) on
(B) on, with a warning
decided: A, the user asked for it
`;
const ANSWERS = 'A1: A\ntime: t\n';
const decide = (changes = '', questions = QUESTIONS) => decisionsOf(questions, changes);
const u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Which look?' };
const d3 = (quote = 'a file of its own', ref = 'D3') => ({ kind: 'decided', ref, quote });
const dod = (source = d3()) => ({
  slug: 'list', touches: ['src/**'], items: [{ id: 'Save', text: 'a change is saved', source }, { id: 'Look', text: 'rows', source: u }],
  required: { featureFlag: { value: 'X_ENABLED', source: d3('on', 'D4') }, backwardCompat: { value: 'same', source: u }, nonGoals: { value: ['x'], source: u }, verifyEnv: { value: 'ci', source: u }, testTiers: { value: ['unit'], source: u } },
});
const ctxOf = (changes = '') => { const decisions = decide(changes); return { answers: ANSWERS, questions: QUESTIONS, ticket: 'the ticket', decisions, decided: (ref, quote) => quoteProblem(decisions, ref, quote) }; };
const problem = (quote, changes = '', ref = 'D3') => quoteProblem(decide(changes), ref, quote);
const adr = (changes = '', over = {}) => renderAdr({ ...ctxOf(changes), dod: dod(), number: 9, date: '2026-12-29', ...over });

describe('decisions of a run', () => {
  // Follow / happy
  it('should give the choice in force when the user changed nothing', () => {
    const d = decide().get('D3');
    assert.deepEqual([...decide().keys()], ['D3', 'D4']);
    assert.deepEqual([d.id, d.title, d.decided, d.reason, d.option.key, d.changed, d.words], ['D3', 'Where does a change go?', 'A', 'older readers would break; five skills read it', 'A', false, '']);
    assert.equal(d.answer, 'A (a file of its own), older readers would break; five skills read it');
  });

  // Follow / happy
  it('should give the choice of the user when the decision was changed', () => {
    const d = decide(`D3: B: keep one file\ntime: ${T}\nwas: A (${T})\n`).get('D3');
    assert.deepEqual([d.option.key, d.words, d.changed, d.answer], ['B', 'keep one file', true, 'B (the file answers.md): keep one file']);
    assert.equal(decide('D3: B\ntime: t\n').get('D3').answer, 'B (the file answers.md)');
    assert.equal(decide('D3: B because one\n  file\ntime: t\n').get('D3').answer, 'B (the file answers.md): because one file');
  });

  // Follow / edge
  it('should give only the words of the user when they pick no option', () => {
    const d = decide('D3: put it in the ticket\ntime: t\n').get('D3');
    assert.deepEqual([d.option, d.changed, d.answer], [null, true, 'put it in the ticket']);
    assert.equal(decide('D3: A and B together\n').get('D3').option, null);
  });

  // Follow / edge
  it('should count as no change when the user picks the same choice again', () => {
    const d = decide(`D3: A\ntime: ${T}\nwas: B (${T})\n`).get('D3');
    assert.deepEqual([d.changed, d.answer], [false, decide().get('D3').answer]);
    assert.deepEqual([decide('D3: A: but small\n').get('D3').changed, decide('D3: A: but small\n').get('D3').answer], [true, 'A (a file of its own): but small']);
  });

  // Parse / edge
  it('should keep the questions as they were when decisions stand between them', () => {
    const alone = QUESTIONS.slice(0, QUESTIONS.indexOf('D3:'));
    assert.deepEqual(parseQuestions(QUESTIONS), parseQuestions(alone));
    assert.deepEqual(parseQuestions(alone.replace('matters: looks\n', '')), parseQuestions(alone));
    assert.equal(decisionsOf('', '').size, 0);
    assert.deepEqual([...parseBlocks('  D1: a\n(A) x\n').decisions.keys()], ['D1'], 'an indented block is not lost');
  });

  // Parse / edge
  it('should end the detail of an option when a decision comes next', () => {
    const [q] = parseQuestions('Q1: x\n(A) a\n  ◆ d\nD1:\n(B) b').values();
    assert.deepEqual(q.options[0].details, [{ level: 0, text: 'd' }]);
  });
});

describe('problems of the saved decisions', () => {
  // Record / fail
  it('should name each missing part when a decision cannot go into the ADR', () => {
    const problems = (text, changes = '') => decisionProblems(text, changes);
    assert.deepEqual(decisionProblems(undefined, undefined), []);
    assert.deepEqual(problems(QUESTIONS), []);
    assert.deepEqual(problems('D1: t\n(A) a\ndecided: A, r\n'), ['D1 needs at least two options']);
    const need = 'D1 needs decided: <letter of an option>, <reason>';
    for (const line of ['', 'decided: C, r', 'decided: A', 'decided: because', 'recommended: A, r']) assert.deepEqual(problems(`D1: t\n(A) a\n(B) b\n${line}\n`), [need], line);
    assert.deepEqual(problems('D1:\n(A) a\n(B) b\ndecided: A, r\n'), ['D1 needs a title']);
  });

  // Record / fail
  it('should name the decision when its id is there twice', () => {
    assert.deepEqual(decisionProblems(`${QUESTIONS}${QUESTIONS.slice(QUESTIONS.indexOf('D4:'))}`, ''), ['D4 is there twice']);
  });

  // Record / edge
  it('should give the same options as the page when the lines have other spaces', () => {
    const d = decide('D1: C\n', 'D1: t\n(A) a\n+ p\n- c\n (B)b\n\t(C) c\ndecided: A, r\n').get('D1');
    assert.deepEqual(d.options.map(o => [o.key, o.label, o.pros, o.cons]), [['A', 'a', ['p'], ['c']], ['B', 'b', [], []], ['C', 'c', [], []]]);
    assert.equal(d.answer, 'C (c)');
  });

  // Record / fail
  it('should name the decision when the user changed one that is not in the questions any more', () => {
    assert.deepEqual(decisionProblems(QUESTIONS, 'D3: B\ntime: t\n\nD9: A\ntime: t\n'), ['the user changed D9, which is not in questions.md: keep each decision that the user saw']);
  });
});

describe('a DoD item that cites a decision', () => {
  // Follow / happy
  it('should pass when the quote is in the option in force', () => {
    assert.deepEqual(checkDod(dod(), ctxOf()), []);
    for (const quote of ['a file of its own', '**answers.decided.md** next to it']) assert.equal(problem(quote), null, quote);
  });

  // Follow / fail
  it('should refuse the item when the user changed the decision and the item still quotes the old choice', () => {
    assert.deepEqual(checkDod(dod(), ctxOf('D3: B\n')), ['Save: quote is not in the choice of D3 that is in force: B (the file answers.md)']);
    assert.equal(problem('the file answers.md', 'D3: B\n'), null);
  });

  // Follow / edge
  it('should pass when the quote is in the words of the user', () => {
    assert.equal(problem('keep one file', 'D3: B: keep one file\n'), null);
    assert.equal(problem('in the ticket', 'D3: put it in the ticket\n'), null);
    assert.match(problem('a file of its own', 'D3: put it in the ticket\n'), /in force: put it in the ticket$/);
  });

  // Follow / fail
  it('should refuse the old choice when the note of the user names it', () => {
    assert.equal(problem('a file of its own', 'D3: B: not a file of its own\n'), 'quote is also in option A of D3: quote words that only option B has');
    assert.equal(problem('a file of its own', 'D3: not a file of its own\n'), 'quote is also in option A of D3: quote words that only the answer of the user has');
    assert.equal(problem('not a file of its own', 'D3: B: not a file of its own\n'), null);
  });

  // Follow / edge
  it('should read no option when the words of the user only start with a letter', () => {
    const d = decide('D3: ?: B is ugly\n').get('D3');
    assert.deepEqual([d.option, d.words, d.answer, d.changed], [null, 'B is ugly', 'B is ugly', true]);
  });

  // Follow / fail
  it('should refuse a quote when it does not tell which option it means', () => {
    assert.equal(problem('A'), 'quote the words of the option of D3, not its letter');
    assert.equal(problem('file'), 'quote is also in option B of D3: quote words that only option A has');
    assert.equal(problem('nothing breaks'), `quote is not in the choice of D3 that is in force: ${decide().get('D3').answer}`);
    assert.equal(problem('x', '', 'D9'), 'D9 is not a decision in questions.md');
    assert.equal(problem('x', '', null), 'null is not a decision in questions.md');
  });

  // Follow / edge
  it('should take the whole title when it is also a part of another title', () => {
    assert.equal(problem('on', '', 'D4'), null);
    assert.equal(problem('on', 'D4: B\n', 'D4'), 'quote is also in option A of D4: quote words that only option B has');
    assert.equal(problem('with a warning', 'D4: B\n', 'D4'), null);
  });

  // Follow / fail
  it('should refuse the item when the check knows no decisions', () => {
    assert.deepEqual(checkDod(dod(), { answers: ANSWERS, ticket: '' }), ['Save: D3 is not a decision in questions.md', 'featureFlag: source D4 is not a decision in questions.md']);
  });

  // Follow / fail
  it('should refuse an item text when it ends with a decision ref', () => {
    const d = dod();
    d.items[0].text = 'a change is saved (A1, D3)';
    assert.match(checkDod(d, ctxOf())[0], /^Save: text ends with a source ref "\(A1, D3\)"/);
  });

  // Follow / happy
  it('should name the decision when the DoD goes to the other skills', () => {
    const ctx = ctxOf();
    assert.ok(renderMarkdown(dod()).includes('decided D3: "a file of its own"'));
    const { dod: items, sourceText } = exportPtdd(dod(), ctx);
    assert.equal(items[0].source, 'D3: a file of its own');
    assert.ok(sourceText.includes('D3: a file of its own\n'));
    const two = { ...dod(), items: [...dod().items, { id: 'On', text: 'on', source: d3('on', 'D4') }, { id: 'Again', text: 'again', source: d3() }] };
    const { requirements, answers } = exportQa(two, ctx);
    assert.deepEqual(requirements.map(r => r.source), [
      { kind: 'user', ref: 'A2', quote: 'a file of its own' }, { kind: 'user', ref: 'A1', quote: 'A' }, { kind: 'user', ref: 'A3', quote: 'on' }, { kind: 'user', ref: 'A4', quote: 'a file of its own' }]);
    assert.equal(answers, `${ANSWERS}\nA2: (D3, decided for the user) a file of its own\n\nA3: (D4, decided for the user) on\n\nA4: (D3, decided for the user) a file of its own\n`);
  });

  // Record / edge
  it('should number the first answer A1 for qa-sweep when the user answered nothing', () => {
    const all = JSON.parse(JSON.stringify(dod()), (_, v) => v?.kind === 'user' ? d3() : v);
    const { requirements, answers } = exportQa(all, { ...ctxOf(), answers: undefined });
    assert.deepEqual(requirements.map(r => r.source.ref), ['A1', 'A2']);
    assert.ok(answers.startsWith('\nA1: (D3, decided for the user) a file of its own\n'), answers);
  });
});

describe('the sources that a DoD reads', () => {
  // Follow / fail
  it('should refuse a source when its kind is unknown', () => {
    const errors = checkDod({ slug: 'x', items: [{ id: 'Aa', text: 't', source: { kind: 'guess', ref: 'D3', quote: 'q' } }] }, {});
    assert.ok(errors.some(e => e.includes('unknown source kind "guess" (spec, ticket, user, decided, or assumed with accepted)')), errors.join('\n'));
  });

  // Follow / edge
  it('should find no answer when the file is missing or the id is of the other kind', () => {
    assert.deepEqual([answerText(undefined, 'A1'), answerText(null, 'D1', 'D'), answerText('A1: x\n', 'D1'), answerText('D1: x\n', 'A1', 'D')], [null, null, null, null]);
    assert.equal(answerText('A1: x\n', undefined), null);
    assert.equal(answerText('D1: x\n', 'D1', 'D').trim(), 'x');
  });
});

describe('decisions in the ADR', () => {
  // Record / happy
  it('should write every option, the choice and the reason when the ADR is made', () => {
    const { text, errors } = adr();
    assert.deepEqual(errors, []);
    assert.ok(text.includes(`### D3: Where does a change go?

Context: source: skills/review-page/answers.mjs
Options considered:
- (A) a file of its own
  - detail: **answers.decided.md** next to it
  - pro: nothing breaks
  - con: one more file
- (B) the file answers.md
Decided for the user: A (a file of its own), older readers would break; five skills read it

### D4: Which default?

Options considered:
- (A) on
`), text);
    assert.ok(text.indexOf('### A1:') < text.indexOf('### D3:') && text.indexOf('### D4:') < text.indexOf('## Interface'));
    assert.ok(text.includes('- [ ] Save (happy, fail, edge): a change is saved (D3)') && text.includes('- feature flag: X_ENABLED (D4)'));
    assert.deepEqual(checkAdr(text), []);
    assert.deepEqual(checkAdrSources(text, { ...ctxOf(), dod: dod() }), []);
  });

  // Record / happy
  it('should also write the change when the user changed the decision', () => {
    const changes = 'D3: B: one file\ntime: t\n', { text } = adr(changes);
    assert.ok(text.includes('Decided for the user: A (a file of its own), older readers would break; five skills read it\nChanged by the user: B (the file answers.md): one file\n'));
    assert.equal(parseAdr(text).decisions.get('D3').answer, 'B (the file answers.md): one file');
    assert.deepEqual(checkAdrSources(text, { ...ctxOf(changes), dod: dod() }), []);
  });

  // Record / fail
  it('should refuse the ADR when a part of a decision was dropped', () => {
    const { text } = adr(), errors = t => checkAdrSources(t, { ...ctxOf(), dod: dod() });
    const cut = text.replace(/### D4:[^]*?(?=## Interface)/, '');
    assert.ok(errors(cut).includes('feature flag cites D4, which is not in the ADR'));
    assert.ok(errors(cut).includes('dropped from the ADR: "Which default?" (D4); keep it word for word'));
    assert.deepEqual(errors(text.replace('  - con: one more file\n', '')), ['dropped from the ADR: "one more file" (D3); keep it word for word']);
    assert.deepEqual(errors(text.replace('- (B) the file answers.md\n', '')), ['D3 needs at least two options', 'dropped from the ADR: "the file answers.md" (D3); keep it word for word']);
    assert.ok(errors(text.replace(/^Decided for the user: A \(a.*\n/m, '')).includes('D3 has no "Decided for the user:" line'));
  });

  // Record / fail
  it('should refuse the ADR when the user changed the decision after it was written', () => {
    const { text } = adr(), stale = changes => checkAdrSources(text, { ...ctxOf(changes), dod: dod() });
    assert.ok(stale('D3: B\n').includes('D3 in the ADR is not the choice in force, B (the file answers.md): re-run dod.mjs adr'));
    const back = checkAdrSources(adr('D3: B\n').text, { ...ctxOf('D3: A\n'), dod: dod() });
    assert.deepEqual(back, [`D3 in the ADR is not the choice in force, ${decide().get('D3').answer}: re-run dod.mjs adr`]);
  });

  // Record / edge
  it('should read a heading such as D1 as plain text when nothing cites it and it is no decision', () => {
    const { text } = adr('', { decisions: undefined, dod: { ...dod(u), required: { ...dod().required, featureFlag: { value: 'none', source: u } } } });
    const other = text.replace('## Interface\n', '## Interface\n\n### D1: first module\n\nSome text.\n');
    assert.deepEqual(checkAdr(other), []);
    assert.equal(text.includes('### D'), false);
  });

  // Record / happy
  it('should give the line of the decision when paired-agent-tdd and qa-sweep read the ADR', () => {
    const { text } = adr('D3: B\n'), parsed = parseAdr(text);
    assert.equal(toPlanDod(parsed, 'docs/adr/9.md')[0].source, 'docs/adr/9.md D3');
    const [r] = toRequirements(parsed, 'docs/adr/9.md');
    assert.deepEqual([r.source.quote, r.dod], ['B (the file answers.md)', 'D3']);
    assert.equal(text.split('\n')[Number(r.source.ref.split(':')[1]) - 1], 'Changed by the user: B (the file answers.md)');
  });

  // Record / fail
  it('should refuse the ADR when the heading of a decision is gone but its words are there', () => {
    const { text } = adr(), cut = text.replace('### D4: Which default?', '**Which default?**'), all = { ...ctxOf(), dod: dod(d3()) };
    all.dod.required.featureFlag.source = u;
    const plain = renderAdr({ ...all, number: 9, date: '2026-12-29' }).text;
    assert.deepEqual(checkAdrSources(plain, all), []);
    assert.ok(checkAdrSources(plain.replace('### D4: Which default?', '**Which default?**'), all).includes('dropped from the ADR: the part "### D4: Which default?"; re-run dod.mjs adr'));
    assert.ok(checkAdr(cut).includes('feature flag cites D4, which is not in the ADR'));
  });

  // Old / edge
  it('should read no decision when the heading is outside the Decision section', () => {
    const { text } = adr(), other = '### D3: storage layout\n\n- (A) one file\n- (B) two files\n';
    const withIface = text.replace('## Interface\n', `## Interface\n\n${other}\n\`\`\`\n${other}\`\`\`\n`);
    assert.notEqual(withIface, text);
    assert.deepEqual(checkAdr(withIface), []);
    assert.deepEqual(checkAdrSources(withIface, { ...ctxOf(), dod: dod() }), []);
  });

  // Old / edge
  it('should pass when an old ADR has a heading like a decision in its text', () => {
    const { text } = adr(), heading = '## Decision\n\n### D9: first module\n\nIt reads the file.\n';
    assert.deepEqual(checkAdr(text.replace('## Decision\n', heading)), []);
    const cites = checkAdr(text.replace('## Decision\n', heading).replaceAll('(D3)', '(D9)'));
    assert.ok(cites.includes('D9 has no "Decided for the user:" line'), cites.join('\n'));
    assert.ok(checkAdr(text.replace('## Decision\n', '## Decision\n\n### D9: x\n\n- (A) one\n')).includes('D9 needs at least two options'));
  });

  // Record / fail
  it('should refuse the ADR when an option of a question has no pro or a quote of the ticket is gone', () => {
    const d = dod();
    d.required.backwardCompat.source = { kind: 'ticket', ref: 'x', quote: 'the ticket' };
    d.required.nonGoals.source = { kind: 'spec', ref: 'a.js:1', quote: 'x' };
    const show = () => 'x', { text } = renderAdr({ ...ctxOf(), dod: d, number: 9, date: '2026-12-29' });
    assert.deepEqual(checkAdr(text, { show }), []);
    assert.ok(checkAdr(text.replace(/^T1: .*$/m, ''), { show }).includes('backward compat cites T1, which is not in the ADR'));
    assert.ok(checkAdr(text.replace('  - pro: small\n', ''), { show }).includes('A1 (A) needs at least one pro and one con'));
    d.items[1].source = d.required.backwardCompat.source;
    const [, r] = toRequirements(parseAdr(renderAdr({ ...ctxOf(), dod: d, number: 9, date: '2026-12-29' }).text), 'docs/adr/9.md');
    assert.equal(r.source.quote, 'the ticket');
  });

  // Record / edge
  it('should not read an answer line of a decision when only a question has one', () => {
    const p = parseAdr('## Decision\n### D1: t\nAnswer: x\nDecided for the user: A (a), r\n### A1: q\nDecided for the user: B\nAnswer: y\n');
    assert.deepEqual([...p.decisions].map(([id, d]) => [id, d.line, d.answer, d.answerLine]), [['D1', 2, 'A (a), r', 4], ['A1', 5, 'y', 7]]);
  });
});

describe('decisions in the plan', () => {
  const ADR = '# 7. X\n\n## Interface\n\niface\n\n## Definition of done\n\nitems\n';
  const plan = (changes, questions) => planOf({ adr: ADR, ticket: '', slug: 'x', decisions: decide(changes, questions) });

  // Plan / happy
  it('should list every decision with its choice and reason when there are some', () => {
    const { text } = plan();
    assert.ok(text.includes(`## Interface

iface

## Decided for the user

- **D3** Where does a change go?
  - A (a file of its own), older readers would break; five skills read it
- **D4** Which default?
  - A (on), the user asked for it
`), text);
  });

  // Plan / happy
  it('should show the change and give another code when the user changes a decision', () => {
    const { text, code, dod: dodCode } = plan('D3: B: one file\n');
    assert.ok(text.includes('older readers would break; five skills read it\n  - Changed by the user: B (the file answers.md): one file\n'));
    assert.notEqual(code, plan().code);
    assert.equal(code, codeOf(text));
    assert.equal(dodCode, plan().dod);
  });

  // Plan / edge
  it('should keep the text as before when there is no decision', () => {
    assert.equal(plan('', '').text, planOf({ adr: ADR, ticket: '', slug: 'x' }).text);
    assert.equal(plan('', '').text.includes('Decided'), false);
  });

  // Plan / fail
  it('should give another code when a decision is added, dropped or gets another reason', () => {
    const codes = [plan('', QUESTIONS), plan('', QUESTIONS.slice(0, QUESTIONS.indexOf('D4:'))), plan('', QUESTIONS.replace('the user asked for it', 'it is safe'))].map(p => p.code);
    assert.equal(new Set(codes).size, 3);
  });
});
