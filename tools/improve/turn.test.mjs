// Tests for turn.mjs: which kind of turn comes next (pure; ADR 0048).
// Run: node --test tools/improve/turn.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CUT, RULES_MAX, cutMax, readUntested, turnOf, untestedOf, untestedSection } from './turn.mjs';

const NOW = new Date('2026-03-04T12:00:00Z');
const PICK = { problem: 'slow-ci', skill: 'alpha' };
const skill = (name, bytes, cases = 3) => ({ name, bytes, cases });
const page = over => ({ skill: 'alpha', verdict: 'pass', date: '2026-02-01', case: 'x', untested: [], ...over });
const cut = over => page({ turn: 'cut', text: 'alpha text', ...over });
const signal = (name, problem = 'p', over = {}) => ({ skill: name, problem, text: `text of ${problem}`, proof: 'https://x/1', date: '2026-01-01', ...over });
const DONE = { alpha: '2026-03-01', beta: '2026-03-02' };
/** The turn of a small repo that is under the cap and has done its refresh. */
const turn = over => turnOf({ pick: PICK, pages: [], roomBytes: 10, skills: [skill('alpha', 500), skill('beta', 900)], hashOf: name => `${name} text`, days: DONE, signals: [], now: NOW, skipRefresh: false, ...over });

describe('the turn of a cut', () => {
  // CutTurn / happy
  it('should be a cut when the text is over the cap or 2 rounds with an exam were no cuts', () => {
    assert.deepEqual(turn({ roomBytes: -7 }), { kind: 'cut', why: 'the text on main is 7 bytes over its cap', skill: 'beta', bytes: 900, bytesMax: 855 });
    const two = turn({ pages: [page(), page({ verdict: 'refused' })] });
    assert.deepEqual([two.kind, two.why], ['cut', 'the last 2 rounds with an exam were not cuts']);
  });

  // CutTurn / fail
  it('should be a problem when the text is not over the cap and only 1 round had an exam', () => {
    assert.deepEqual(turn({ roomBytes: 0, pages: [page(), page({ verdict: 'stopped' }), page({ verdict: 'stopped' })] }), { kind: 'problem', why: 'the most frequent problem', skill: 'alpha', problem: 'slow-ci' });
    assert.equal(turn({ pages: [page(), page(), cut({ date: '2026-02-02' }), page({ date: '2026-02-03' })] }).kind, 'problem');
  });

  // CutTurn / edge
  it('should use the time of day when rounds of one day are compared', () => {
    const day = '2026-03-01', at = h => ({ date: day, at: `${day}T0${h}:00:00.000Z` });
    assert.equal(turn({ pages: [cut(at(3)), page(at(1)), page(at(2))] }).kind, 'problem');
    assert.equal(turn({ pages: [cut(at(1)), page(at(3)), page(at(2))] }).kind, CUT);
    assert.equal(turn({ pages: [cut({ ...at(9), verdict: 'stopped' }), page(at(3)), page(at(2))] }).kind, CUT); // a stopped cut is no cut
    assert.equal(turn({ pages: [cut(at(1)), page({ date: day }), page(at(2))] }).kind, 'problem'); // an old page has no time: it was first
  });

  // CutPick / happy
  it('should name the largest skill when no text had a cut round', () => {
    assert.equal(turn({ roomBytes: -1, skipRefresh: true, skills: [skill('alpha', 5), skill('beta', 7), skill('gamma', 6)] }).skill, 'beta');
    assert.equal(turn({ roomBytes: -1, skipRefresh: true, skills: [skill('delta', 7), skill('beta', 7)] }).skill, 'beta');
  });

  // CutPick / fail
  it('should go to the next skill when the text of today had a cut round', () => {
    const tried = cut({ skill: 'beta', text: 'beta text', verdict: 'stopped' });
    assert.equal(turn({ roomBytes: -1, pages: [tried] }).skill, 'alpha');
    assert.equal(turn({ roomBytes: -1, pages: [{ ...tried, text: 'an older text' }] }).skill, 'beta');
    assert.equal(turn({ roomBytes: -1, pages: [{ ...tried, turn: undefined }] }).skill, 'beta');
  });

  // CutPick / edge
  it('should be a problem again when no skill is left, and leave out a skill with no case', () => {
    const pages = [cut(), cut({ skill: 'beta', text: 'beta text' })];
    assert.equal(turn({ roomBytes: -1, pages }).kind, 'problem');
    assert.equal(turn({ roomBytes: -1, pages, pick: null }), null);
    assert.equal(turn({ roomBytes: -1, skills: [skill('alpha', 500), skill('new', 900, 0)] }).skill, 'alpha');
  });

  // CutMin / edge
  it('should round the largest size down when 95% is not a whole number', () => {
    assert.deepEqual([0, 1, 20, 21, 1000].map(cutMax), [0, 0, 19, 19, 950]);
  });
});

describe('the turn of a refresh', () => {
  const six = ['a', 'b', 'c', 'd', 'e', 'f'].map(n => skill(n, 10)), names = t => t.skills.map(s => s.skill);

  // RefreshDue / happy
  it('should come before a cut and a problem when the month has no refresh', () => {
    const t = turn({ roomBytes: -1, days: { alpha: '2026-02-28', beta: '2026-02-27' } });
    assert.deepEqual([t.kind, t.why, names(t)], ['refresh', '2 skills still need a new case in 2026-03', ['beta', 'alpha']]);
    assert.equal(turn({ days: {} }).kind, 'refresh');
  });

  // RefreshDue / fail
  it('should not be a refresh when 5 skills had one in this month', () => {
    const days = Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map(n => [n, '2026-03-01']));
    assert.equal(turn({ skills: six, days }).kind, 'problem');
    assert.deepEqual(names(turn({ skills: six, days: { ...days, e: '2026-02-01' } })), ['f']);
  });

  // RefreshDue / edge
  it('should follow the month in UTC when the day changes', () => {
    const days = { alpha: '2026-02-28', beta: '2026-02-28' };
    assert.equal(turn({ days, now: new Date('2026-02-28T23:59:59Z') }).kind, 'problem');
    assert.equal(turn({ days, now: new Date('2026-03-01T00:00:00Z') }).kind, 'refresh');
    assert.equal(turn({ days: { alpha: '2026-04-01', beta: '2026-04-01' } }).kind, 'problem'); // a clock that is behind
    assert.equal(turn({ days: {}, skipRefresh: true }).kind, 'problem');
  });

  // RefreshPick / happy
  it('should name 5 skills with the oldest refresh first when more are open', () => {
    const days = { a: '2026-02-01', b: '2026-01-01', c: '2026-02-01', d: '2026-01-15', e: '2026-02-02', f: '2026-02-03' };
    assert.deepEqual(names(turn({ skills: six, days, signals: [signal('c')] })), ['b', 'd', 'c', 'a', 'e']);
  });

  // RefreshPick / fail
  it('should not count a finding that needs no work when it sorts the skills', () => {
    const signals = [signal('alpha', 'no-problem'), signal('alpha', 'no-problem'), signal('beta')];
    const [first, second] = turn({ days: {}, signals }).skills;
    assert.deepEqual([first.skill, first.problems.length, second.skill, second.problems], ['beta', 1, 'alpha', []]);
  });

  // RefreshPick / edge
  it('should list each problem one time with its newest text when a skill has many signals and 2 cut pages', () => {
    const signals = [signal('alpha', 'p', { text: 'new', date: '2026-01-09' }), signal('alpha'), ...Array.from({ length: 9 }, (_, i) => signal('alpha', `q${i}`))];
    const pages = [cut({ date: '2026-02-02', untested: ['newer rule'] }), cut({ untested: ['older rule'] }), page({ date: '2026-02-09', untested: ['no cut'] })];
    const { skills: [alpha] } = turn({ days: {}, signals, pages });
    assert.deepEqual([alpha.last, alpha.problems.length, alpha.problems[0], alpha.untested], [null, 8, { problem: 'p', text: 'new', proof: 'https://x/1' }, ['newer rule']]);
  });
});

describe('the rules with no case', () => {
  // CutPage / edge
  it('should give the same rules when they are written to a page and read again', () => {
    const rules = readUntested('- one rule\n\n  two | rules\r\n* three\n');
    assert.deepEqual(rules, ['one rule', 'two | rules', 'three']);
    assert.deepEqual(untestedOf(`## Result\n\n- no\n\n${untestedSection(rules, 12)}\n\n## Needs code\n\n- no\n`), rules);
    assert.deepEqual(['', '## Rules with no case\n\nNone.\n'].map(untestedOf), [[], []]);
  });

  // CutPage / fail
  it('should refuse the list when it is empty, too long or has a long line', () => {
    assert.throws(() => readUntested(' \n-\n'), /no rule/);
    assert.throws(() => readUntested('a rule\n'.repeat(11)), /11 rules, the limit is 10/);
    assert.throws(() => readUntested('x'.repeat(161)), /rule 1 has 161 bytes, the limit is 160/);
    assert.equal(readUntested(`${'x'.repeat(160)}\n`.repeat(RULES_MAX)).length, RULES_MAX);
  });
});

describe('any input', () => {
  // OneTurn / edge
  it('should name exactly one kind of turn when the state is random', () => {
    let seed = 7;
    const random = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
    const day = () => `2026-0${1 + random(3)}-0${1 + random(9)}`;
    for (let i = 0; i < 500; i++) {
      const skills = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].slice(0, random(8)).map(n => skill(n, random(50), random(3)));
      const days = Object.fromEntries(skills.filter(() => random(2)).map(s => [s.name, day()]));
      const pages = Array.from({ length: random(6) }, () => page({ date: day(), verdict: ['pass', 'refused', 'stopped'][random(3)], skill: 'abcdefg'[random(7)], ...(random(2) && { turn: 'cut', text: 'abcdefg'[random(7)] }) }));
      const t = turn({ skills, days, pages, hashOf: n => n, roomBytes: random(3) - 1, pick: random(2) ? PICK : null, skipRefresh: random(4) === 0 });
      const examined = skills.filter(s => s.cases), done = examined.filter(s => (days[s.name] ?? '') >= '2026-03');
      if (t?.kind === 'refresh') {
        assert.equal(t.skills.length, Math.min(5, examined.length) - done.length);
        assert.ok(t.skills.every(s => !done.some(d => d.name === s.skill)));
      } else if (t?.kind === 'cut') {
        assert.ok(!pages.some(p => p.turn === 'cut' && p.skill === t.skill && p.text === t.skill));
        assert.ok(t.bytesMax <= t.bytes * 0.95);
      } else assert.ok(t === null || t.problem === 'slow-ci');
    }
  });
});
