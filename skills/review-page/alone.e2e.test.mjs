// The skill works with only its own folder installed, as the skills CLI installs it (ADR 0033).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = fileURLToPath(new URL('.', import.meta.url));

/** An empty folder with only this skill, a HOME and a work folder -> { work, home, run }. */
function install() {
  const root = mkdtempSync(join(tmpdir(), 'review-alone-'));
  const skill = join(root, 'skills', 'review-page'), home = join(root, 'home'), work = join(root, 'work');
  cpSync(SKILL, skill, { recursive: true });
  mkdirSync(home);
  mkdirSync(work);
  const run = (...args) => {
    const r = spawnSync(process.execPath, [join(skill, 'review-page.mjs'), ...args],
      { cwd: work, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: home, REVIEW_PAGE_LANGUAGE: 'en' } });
    assert.match(r.stdout, /^[^\n]+\n$/, r.stderr);
    return { code: r.status, out: JSON.parse(r.stdout) };
  };
  return { root, work, home, run };
}

const block = n => [`Q${n}: Title ${n}`, `source: message ${n}`, 'doing: build', 'why: it blocks', 'gain: a page',
  '(A) one', '  + fast', '  - big', '(B) two', '  + small', '  - slow', 'recommended: A, it is fast', ''].join('\n');

describe('the skill folder alone', () => {
  // Alone / happy
  // allow: Blank Alone
  it('should check, ask, save and ask again when only the skill folder is installed', () => {
    const { root, work, home, run } = install(), file = join(work, 'q.md'), page = join(work, 'q.html');
    writeFileSync(file, `brief: The work.\n\n${block(1)}\n${block(2)}`);
    assert.deepEqual(run('check', file), { code: 0, out: { ok: true, questions: 2 } });
    assert.deepEqual(run('page', file), { code: 0, out: { ok: true, page, round: 1, answered: [], open: ['Q1', 'Q2'] } });
    assert.deepEqual(run('answers', file, '--line', 'Q1 B: small is good'), { code: 0, out: {
      ok: true, answers: join(work, 'answers.md'), saved: [{ id: 'Q1', pick: 'B', note: 'small is good' }], confirm: [], page, round: 2, answered: ['Q1'], open: ['Q2'] } });

    writeFileSync(file, `${readFileSync(file, 'utf8')}\n${block(3)}`);
    assert.deepEqual(run('page', file), { code: 0, out: { ok: true, page, round: 2, answered: ['Q1'], open: ['Q2', 'Q3'] } });
    const html = readFileSync(page, 'utf8');
    assert.ok(html.includes('<details class="item done" data-done="Q1">') && !html.includes('data-item="Q1"'));
    assert.ok(html.includes('data-item="Q2"') && html.includes('data-item="Q3"'));

    assert.deepEqual(readdirSync(work).sort(), ['answers.md', 'q.html', 'q.md']);
    assert.deepEqual(readdirSync(home), []);
    assert.deepEqual(readdirSync(root).sort(), ['home', 'skills', 'work']);
  });

  // Alone / fail
  // allow: Blank Alone
  it('should save nothing when the line names an unknown question', () => {
    const { work, run } = install(), file = join(work, 'q.md');
    writeFileSync(file, `brief: The work.\n\n${block(1)}`);
    assert.deepEqual(run('answers', file, '--line', 'Q1 A, Q7 A'), { code: 1, out: { ok: false, errors: ['Q7 is not a question in this file'] } });
    assert.deepEqual(readdirSync(work), ['q.md']);
  });

  // Alone / edge
  // allow: Blank Alone
  it('should ask and save when the questions are JSON', () => {
    const { work, run } = install(), file = join(work, 'q.json');
    const options = ['A', 'B'].map(letter => ({ letter, text: letter, pros: ['p'], cons: ['c'] }));
    writeFileSync(file, JSON.stringify({ brief: 'The work.', questions: [
      { id: 'Q1', title: 'Which?', source: 'ticket', context: '', doing: 'd', why: 'w', gain: 'g', options, recommended: 'A', reason: 'r' }] }));
    assert.deepEqual(run('check', file), { code: 0, out: { ok: true, questions: 1 } });
    const { code, out } = run('answers', file, '--line', 'Q1 A');
    assert.equal(code, 0);
    assert.deepEqual([out.answered, out.open, out.round], [['Q1'], [], 1]);
    assert.deepEqual(readdirSync(work).sort(), ['answers.md', 'q.html', 'q.json']);
  });
});
