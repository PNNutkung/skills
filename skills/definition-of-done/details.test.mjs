// Kigou details of a question on their way to the page and the ADR (docs/adr/0047-kigou-options.md).
// flags: defaults (the flags are passed in env objects)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkAdrSources, parseAdr, parseQuestions, renderAdr } from './adr.mjs';
import { questionsCmd } from './dod.mjs';

const J = '\u3000', EN = { REVIEW_PAGE_LANGUAGE: 'en' };
const LONG = Array.from({ length: 26 }, () => 'word').join(' ');
const QUESTIONS = `brief: The work.
Q1: Which rule?
matters: scope
source: ticket line 3
  ◆ seen in two pages
context: two exist
doing: decide
  ◆ not kept
why: it blocks
gain: a rule
(A) Keep it
  ◆ **Target**
  ${J}→ 0 missed bugs
     on the big case
  ${J.repeat(4)}① deep
  ※ see #5
  + pro: no work
  - slow
(B) Change it
  ${J}◆ starts lower
  + fast
  ◆ late detail
  - big
recommended: A, it is safe
  ◆ PR #152 shows it
time: t
`;
const u = { kind: 'user', ref: 'A1', quote: 'A', question: 'Q1' };
const DOD = {
  slug: 'rule', touches: ['src/**'], items: [{ id: 'AC1', text: 'the rule stays', source: u }],
  required: { featureFlag: { value: 'none', source: u }, backwardCompat: { value: 'same', source: u }, nonGoals: { value: ['x'], source: u }, verifyEnv: { value: 'ci', source: u }, testTiers: { value: ['unit'], source: u } },
};
const SRC = { dod: DOD, answers: 'A1: A\ntime: t\n', questions: QUESTIONS, ticket: '' };
const adr = (questions = QUESTIONS) => renderAdr({ ...SRC, questions, number: 9, date: '2026-12-26' });

describe('details in the ADR', () => {
  // Adr / happy
  it('should write each detail as a nested list item under its option when questions.md has details', () => {
    const { text, errors } = adr();
    assert.deepEqual(errors, []);
    assert.ok(text.includes(`- (A) Keep it
  - detail: **Target**
    - detail: 0 missed bugs on the big case
      - detail: deep
  - detail: see #5
  - pro: pro: no work
  - con: slow
- (B) Change it
  - detail: starts lower
  - detail: late detail
  - pro: fast
  - con: big
Recommended: A, it is safe; PR #152 shows it
Answer: A (Keep it)
`), text);
    assert.ok(text.includes('Context: source: ticket line 3; seen in two pages; two exist\n'));
    assert.ok(!text.includes('not kept'));
  });

  // Adr / fail
  it('should name the detail when somebody drops it from the ADR', () => {
    const { text } = adr();
    assert.deepEqual(checkAdrSources(text, SRC), []);
    assert.deepEqual(checkAdrSources(text.replace('      - detail: deep\n', ''), SRC), ['dropped from the ADR: "deep" (Q1 (A) detail); keep it word for word']);
  });

  // Adr / edge
  it('should read only the pros and cons of an option when a detail looks like one', () => {
    const { text } = adr(QUESTIONS.replace('see #5', 'pro: not a pro'));
    assert.deepEqual(parseAdr(text).decisions.get('A1').options.map(o => [o.label, o.pros, o.cons]), [['Keep it', ['pro: no work'], ['slow']], ['Change it', ['fast'], ['big']]]);
  });

  // Adr / edge
  it('should keep details of one level side by side when a level above them is missing', () => {
    const levels = body => parseQuestions(`Q1: x\n(A) a\n${body}`).get(1).options[0].details.map(d => d.level);
    assert.deepEqual(levels(`${J}${J}→ a\n${J}${J}→ b\n${J}→ c\n◆ d\n${J}${J}→ e\n${J}${J}→ f`), [0, 0, 0, 0, 1, 1]);
    assert.deepEqual(levels(`◆ a\n${J}→ b\n${J}${J}※ c\n${J}→ d\n◆ e`), [0, 1, 2, 1, 0]);
  });

  // Adr / edge
  it('should put no semicolon before the first detail when the line above it is empty', () => {
    const q = parseQuestions('Q1: x\nsource:\n◆ one\n◆ two\ncontext:\n◆ three\nrecommended: A,\n◆ why').get(1);
    assert.deepEqual([q.context, q.recommended], ['source: one; two; three', 'A, why']);
  });

  // Adr / fail
  it('should not join a line to the detail above it when the line is a part of the question', () => {
    const q = parseQuestions('Q1: x\n(A) a\n  ◆ d\n  recommended:A, x\n  ◆ why').get(1);
    assert.deepEqual([q.options[0].details, q.recommended], [[{ level: 0, text: 'd' }], 'A, x; why']);
    for (const line of ['  source: s', ' context: c', ' doing: x', ' why: x', '  time: t', '  (B) b', ' Q2: y', '  +', '  -']) {
      assert.deepEqual(parseQuestions(`Q1: x\n(A) a\n  ◆ d\n${line}`).get(1).options[0].details, [{ level: 0, text: 'd' }], line);
    }
  });

  // Adr / edge
  it('should join a line that starts with a sign to the detail above it when no option is open yet', () => {
    const q = parseQuestions('Q1: x\nsource: s\n  ◆ total is price\n    - discount\n    + tax\n(A) a').get(1);
    assert.equal(q.context, 'source: s; total is price - discount + tax');
  });

  // Same / happy
  it('should give no details when questions.md has no Kigou line', () => {
    const plain = QUESTIONS.split('\n').filter(l => !/^\s*[◆→※①]/.test(l)).join('\n');
    assert.deepEqual(parseQuestions(plain).get(1).options.map(o => o.details), [[], []]);
    assert.ok(!adr(plain).text.includes('detail:'));
  });

  // Adr / edge
  it('should keep no Kigou line when it stands before the first question or under its title', () => {
    const q = parseQuestions('◆ intro\nQ1: x\n◆ lost\ncontext: c').get(1);
    assert.deepEqual([q.text, q.context, q.options], ['x', 'c', []]);
  });
});

describe('dod.mjs questions with the limit', () => {
  const packed = QUESTIONS.replace('(A) Keep it', `(A) ${LONG}`);
  const run = (text, env = {}, answers) => {
    const dir = mkdtempSync(join(tmpdir(), 'dod-details-'));
    writeFileSync(join(dir, 'questions.md'), text);
    if (answers) writeFileSync(join(dir, 'answers.md'), answers);
    return { out: questionsCmd({ run: dir }, { ...EN, ...env }), page: join(dir, 'questions.html') };
  };

  // Stop / fail
  it('should write no page when an open question has a packed option', () => {
    const { out, page } = run(packed);
    assert.equal(out.ok, false);
    assert.deepEqual(out.errors.map(e => e.slice(0, 22)), ['Q1 (A) title: 26 words']);
    assert.equal(existsSync(page), false);
  });

  // Rows / happy
  it('should write the page with the rows when the options are short', () => {
    const { out, page } = run(QUESTIONS);
    assert.equal(out.ok, true, JSON.stringify(out));
    assert.ok(readFileSync(page, 'utf8').includes('<div class="details">'));
  });

  // Sent / edge
  it('should write the page when the packed question has an answer', () => {
    assert.equal(run(packed, {}, 'A1: A\ntime: t\n').out.ok, true);
  });

  // Flag / happy
  it('should write the page when a flag turns the limit or the question check off', () => {
    assert.equal(run(packed, { REPLY_STYLE_KIGOU_ENABLED: 'false' }).out.ok, true);
    assert.equal(run(packed, { DOD_QUESTIONS_CHECK_ENABLED: 'false' }).out.ok, true);
  });

  // Flag / fail
  it('should stop with the fix when the flag is neither true nor false', () => {
    assert.throws(() => run(QUESTIONS, { REPLY_STYLE_KIGOU_ENABLED: '1' }), /REPLY_STYLE_KIGOU_ENABLED="1" is not valid: use true or false/);
  });

  // Same / fail
  it('should name the install line when the review-page skill is an older one', () => {
    assert.deepEqual(questionsCmd({ run: tmpdir() }, EN, { checkText: () => [] }),
      { ok: false, errors: ['questions needs a newer review-page skill: npx skills add PNNutkung/skills --skill review-page'] });
  });

  // Flag / edge
  it('should need no newer review-page skill when the question check is off', () => {
    const older = { questionPage: (file, { limit }) => ({ page: '/x.html', limit }) }, dir = mkdtempSync(join(tmpdir(), 'dod-details-'));
    writeFileSync(join(dir, 'questions.md'), QUESTIONS);
    assert.deepEqual(questionsCmd({ run: dir }, { ...EN, DOD_QUESTIONS_CHECK_ENABLED: 'false' }, older),
      { ok: true, questions: join(dir, 'questions.md'), page: '/x.html', limit: false });
  });

  // Copy / fail
  it('should refuse the copy when one of its lines is over the limit', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dod-details-'));
    writeFileSync(join(dir, 'questions.md'), QUESTIONS);
    writeFileSync(join(dir, 'questions.th.md'), packed);
    const out = questionsCmd({ run: dir }, {});
    assert.deepEqual(out.errors.map(e => e.slice(0, 32)), ['the copy: Q1 (A) title: 26 words']);
  });
});
