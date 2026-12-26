// The log line of a retro whose proposals wait for an answer (ADR 0044): `open <n>`, then the same line updated after the answers.
// run() in-process on a run folder made by hand, with a fixed clock.
// flags: defaults, only the page language is set (no RETRO_* flag is in the env)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { LOG_FILE } from './report.mjs';
import { run as retro } from './retro.mjs';

const DAY1 = Date.parse('2026-01-05T10:00:00Z'), DAY2 = Date.parse('2026-01-09T10:00:00Z');
const FINDINGS = [{ id: 'F1', title: 'one', verify: 'passed' }, { id: 'F2', title: 'two', verify: 'no-evidence' }, { id: 'F3', title: 'three', verify: 'not-passed' }];
const proposal = n => ({ id: `P${n}`, finding: 'F1', text: `proposal ${n}`, files: [`f${n}.md`] });

function setup(t) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'retro-log-open-')));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  t.mock.timers.enable({ apis: ['Date'], now: DAY1 });
  const repo = join(base, 'repo'), file = join(repo, LOG_FILE);
  mkdirSync(repo);
  /** A run folder as collect and check leave it, with n proposals. */
  const retroRun = (name, { work = 'feat', n = 2, tokens = 100, facts = { work: { label: work }, totals: { sessions: 1, tokens }, ratchet: { rules: [] } } } = {}) => {
    const dir = join(base, name);
    mkdirSync(dir);
    const put = (f, v) => writeFileSync(join(dir, f), JSON.stringify(v));
    put('collect.json', { repo, ...facts });
    put('verified.json', FINDINGS);
    put('proposals.json', Array.from({ length: n }, (_, i) => proposal(i + 1)));
    return {
      answer: text => writeFileSync(join(dir, 'answers.md'), `A1: ${text}\ntime: 2026-01-05T11:00:00Z\n`),
      log: () => {
        const r = retro(['log', '--run', dir], { REVIEW_PAGE_LANGUAGE: 'en' }, repo);
        assert.equal(r.code, 0, JSON.stringify(r.out));
        return r.out.row;
      },
    };
  };
  const text = () => readFileSync(file, 'utf8');
  const rows = () => text().split('\n').filter(l => /^\| \d{4}-/.test(l));
  return { file, retroRun, text, rows, nextDay: () => t.mock.timers.setTime(DAY2) };
}
const line = (approved, { date = '2026-01-05', work = 'feat', tokens = 100 } = {}) => `| ${date} | ${work} | 1 | ${tokens} | 3 | 1 | ${approved} | 0 |`;

describe('log before the answers', () => {
  // RetroAfter / happy
  it('should say open with the number of proposals when none has an answer', t => {
    const s = setup(t), r = s.retroRun('one');
    assert.equal(r.log().approved, 'open 2');
    assert.deepEqual(s.rows(), [line('open 2')]);
  });

  // RetroAfter / edge
  it('should count only the proposals that still wait when some have an answer', t => {
    const s = setup(t), r = s.retroRun('one', { n: 3 });
    r.answer('P1 A');
    assert.equal(r.log().approved, 'open 2');
    r.answer('P1 A, P2 B');
    assert.equal(r.log().approved, 'open 1');
    assert.deepEqual(s.rows(), [line('open 1')]);
  });

  // RetroAfter / edge
  it('should keep all proposals open when an answer names a proposal that does not exist', t => {
    const s = setup(t), r = s.retroRun('one');
    r.answer('P9 ok');
    assert.equal(r.log().approved, 'open 2');
  });

  // RetroAfter / edge
  it('should give the number of approved proposals when there is no proposal or each has an answer', t => {
    const s = setup(t);
    assert.equal(s.retroRun('none', { n: 0 }).log().approved, 0);
    const no = s.retroRun('no'), mixed = s.retroRun('mixed');
    no.answer('P1 no, P2 B');
    mixed.answer('P1 ok, P2 B');
    assert.equal(no.log().approved, 0);
    assert.equal(mixed.log().approved, 1);
    assert.deepEqual(s.rows(), [line(0), line(0), line(1)]);
  });

  // RetroAfter / edge
  it('should write zeros and an empty name when the collected facts are old and name nothing', t => {
    const s = setup(t), r = s.retroRun('one', { n: 0, facts: {} });
    writeFileSync(join(dirname(dirname(dirname(s.file))), '.ratchet.json'), JSON.stringify({ version: 1, rules: { mine: {} } }));
    const { work, sessions, tokens, ratchetRules } = r.log();
    assert.deepEqual([work, sessions, tokens, ratchetRules], ['', 0, 0, 1]);
  });
});

describe('log again after the answers', () => {
  // RetroAfter / happy
  it('should replace its own line in place and keep the first date when the answers came later', t => {
    const s = setup(t), r = s.retroRun('one');
    r.log();
    s.retroRun('other', { work: 'later', n: 0 }).log();
    const before = s.text();
    s.nextDay();
    r.answer('P1 A, P2 B');
    assert.equal(r.log().approved, 1);
    assert.equal(s.text(), before.replace(line('open 2'), line(1)), 'every other byte stays');
    assert.deepEqual(s.rows(), [line(1), line(0, { work: 'later' })]);
  });

  // RetroAfter / happy
  it('should follow its line when the log runs a third time', t => {
    const s = setup(t), r = s.retroRun('one');
    r.log();
    r.answer('P1 A');
    r.log();
    r.answer('P1 A, P2 A');
    r.log();
    assert.deepEqual(s.rows(), [line(2)]);
  });

  // RetroAfter / fail
  it('should not touch the line of the first run when another run has the same branch name', t => {
    const s = setup(t), first = s.retroRun('one', { tokens: 100 }), second = s.retroRun('two', { tokens: 200 });
    first.log();
    second.log();
    assert.deepEqual(s.rows(), [line('open 2'), line('open 2', { tokens: 200 })], 'a second run adds its own line');
    second.answer('P1 A, P2 B');
    second.log();
    assert.deepEqual(s.rows(), [line('open 2'), line(1, { tokens: 200 })]);
  });

  // RetroAfter / fail
  it('should change the line of the second run when both runs wrote the same text', t => {
    const s = setup(t), first = s.retroRun('one'), second = s.retroRun('two');
    first.log();
    second.log();
    second.answer('P1 A, P2 B');
    second.log();
    assert.deepEqual(s.rows(), [line('open 2'), line(1)]);
  });

  // RetroAfter / edge
  it('should append a line when the one it wrote is not in the file any more', t => {
    const s = setup(t), r = s.retroRun('one');
    r.log();
    s.retroRun('other', { work: 'later', n: 0 }).log();
    writeFileSync(s.file, s.text().replace(`${line('open 2')}\n`, ''));
    r.answer('P1 A, P2 A');
    r.log();
    assert.deepEqual(s.rows().map(l => l.split(' | ').slice(1).join(' | ')), [line(0, { work: 'later' }), line(2)].map(l => l.split(' | ').slice(1).join(' | ')));
  });

  // RetroAfter / edge
  it('should write a whole new log when the file is gone', t => {
    const s = setup(t), r = s.retroRun('one');
    assert.equal(r.log().approved, 'open 2');
    rmSync(dirname(s.file), { recursive: true });
    r.answer('P1 A, P2 A');
    r.log();
    assert.ok(existsSync(s.file) && s.text().startsWith('# Retro log\n'));
    assert.deepEqual(s.rows(), [line(2)]);
  });

  // RetroAfter / edge
  it('should find its line when the branch name holds a table sign', t => {
    const s = setup(t), r = s.retroRun('one', { work: 'fix|$&' });
    r.log();
    r.answer('P1 A, P2 B');
    r.log();
    assert.deepEqual(s.rows(), [line(1, { work: 'fix\\|$&' })]);
  });
});
