// Tests for fixes.mjs: does a merged fix help in real work? (unit and fuzz; ADR 0050)
// Run: node --test tools/improve/fixes.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CAME_BACK, WATCHING, WORKS_MIN, fixStates } from './fixes.mjs';
import { signal } from './fixtures/kit.mjs';

const FIX = { problem: 'slow-ci', skill: 'alpha', pr: 'pr-7', commit: 'fix', day: '2026-02-01' };
const BEFORE = '2026-01-10', AFTER = '2026-02-10';
/** works: one letter each: b/B before the fix, a/A after it; a big letter had the problem. */
function state(works, { fix = FIX, more = [], hasFix = () => null } = {}) {
  const day = c => (c.toLowerCase() === 'b' ? BEFORE : AFTER), log = [...works].map((c, i) => ({ date: day(c), work: `w${i}`, findings: 1 }));
  const signals = [...works].flatMap((c, i) => (c < 'a' ? [signal({ date: day(c), work: `w${i}`, proof: `p${i}` })] : []));
  return fixStates({ fixes: [fix], log, signals: [...signals, ...more], hasFix })[0];
}

describe('how long a fix is watched', () => {
  // Quiet / happy
  it('should be solved when the problem stays away for 3 times the old gap', () => {
    assert.deepEqual(state('BbbBbb' + 'a'.repeat(8)), { problem: 'slow-ci', skill: 'alpha', pr: 'pr-7', state: 'watching', quiet: 8, needed: 9 });
    assert.deepEqual(state('BbbBbb' + 'a'.repeat(9)), { problem: 'slow-ci', skill: 'alpha', pr: 'pr-7', state: 'solved', quiet: 9, needed: 9 });
  });

  // Quiet / edge
  it('should round up and need at least 5 works when the gap is short', () => {
    assert.equal(state('BBb').needed, WORKS_MIN);
    assert.equal(state('BBBbbbb').needed, 7);
    assert.equal(state('BBBbbbbb').needed, 8);
    assert.equal(state('').needed, WORKS_MIN);
  });

  // Quiet / edge
  it('should count one case when the log never had the problem', () => assert.equal(state('bbbb').needed, 12));

  // Quiet / edge
  it('should count one case when a work found the problem two times', () => {
    const twice = [signal({ date: BEFORE, work: 'w0', finding: 'F2' }), signal({ date: BEFORE, work: 'w1', problem: 'other' })];
    assert.equal(state('Bbbb', { more: twice }).needed, 12);
  });

  // Quiet / fail
  it('should not be solved when the problem came back, also after many quiet works', () => {
    assert.deepEqual(state('BB' + 'a'.repeat(20) + 'A'), { problem: 'slow-ci', skill: 'alpha', pr: 'pr-7', state: 'came back', quiet: 20, needed: 5, proof: 'p22' });
  });

  // Quiet / edge
  it('should keep the counts right when the works are random', () => {
    let seed = 5;
    const random = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 300; round++) {
      const works = Array.from({ length: random(30) }, () => 'bBaA'[random(4)]).join(''), count = c => [...works].filter(x => x === c).length;
      const out = state(works), before = count('b') + count('B');
      assert.equal(out.quiet, count('a'));
      assert.ok(out.needed >= 5 && out.needed * Math.max(count('B'), 1) >= 3 * before);
      assert.ok(out.needed === 5 || (out.needed - 1) * Math.max(count('B'), 1) < 3 * before);
      assert.equal(out.state, count('A') ? 'came back' : out.quiet >= out.needed ? 'solved' : 'watching');
    }
  });
});

describe('2 fixes of one problem', () => {
  // TwoFails / edge
  it('should give a case only to the newest fix when the work had 2 of them', () => {
    const second = { ...FIX, pr: 'pr-9', day: '2026-03-01' }, other = { ...FIX, problem: 'other', day: '2026-02-05' }, at = date => signal({ date, work: date }), log = ['2026-02-10', '2026-03-10'].map(date => ({ date, work: date, findings: 1 }));
    const states = (signals, fixes = [FIX, other, second]) => fixStates({ fixes, log, signals, hasFix: () => null }).filter(f => f.problem === 'slow-ci').map(f => [f.state, f.quiet]);
    assert.deepEqual(states([at('2026-03-10')]), [[WATCHING, 1], [CAME_BACK, 0]]);
    assert.deepEqual(states([at('2026-03-10')], [FIX, second]), [[WATCHING, 1], [CAME_BACK, 0]]);
    assert.deepEqual(states([at('2026-02-10')]), [[CAME_BACK, 0], [WATCHING, 1]]);
  });
});

describe('a work that began with the old text', () => {
  const late = over => ({ log: [{ date: AFTER, work: 'x', findings: 1 }], signals: [signal({ date: AFTER, work: 'x', base: 'old', ...over })] });
  const one = ({ log, signals }, hasFix) => fixStates({ fixes: [FIX], log, signals, hasFix })[0];

  // OldText / happy
  it('should not count when its first commit stands before the fix', () => {
    assert.deepEqual([one(late(), () => false).state, one(late({ problem: 'other' }), () => false).quiet], ['watching', 0]);
  });

  // OldText / fail
  it('should count as a case when its first commit has the fix, also on the day of the fix', () => {
    const today = { log: [{ date: FIX.day, work: 'x', findings: 1 }], signals: [signal({ date: FIX.day, work: 'x', base: 'new' })] };
    assert.equal(one(today, (base, commit) => base === 'new' && commit === 'fix').state, CAME_BACK);
  });

  // OldText / edge
  it('should go by the day when a line has no commit or the repo does not know it', () => {
    const at = (date, base) => one({ log: [{ date, work: 'x', findings: 1 }], signals: [signal({ date, work: 'x', ...(base && { base }) })] }, () => null).state;
    assert.deepEqual([at(FIX.day), at('2026-02-02'), at(FIX.day, 'gone'), at('2026-02-02', 'gone')], ['watching', 'came back', 'watching', 'came back']);
  });

  // OldText / edge
  it('should tell 2 works apart when they have the same day and branch', () => {
    const log = [1, 2, 3].map(() => ({ date: AFTER, work: 'x', findings: 1 }));
    const signals = [signal({ date: AFTER, work: 'x', run: 'one', base: 'old' }), signal({ date: AFTER, work: 'x', run: 'two', base: 'new', problem: 'other' })];
    assert.deepEqual(fixStates({ fixes: [FIX], log, signals, hasFix: base => base === 'new' })[0], { problem: 'slow-ci', skill: 'alpha', pr: 'pr-7', state: 'watching', quiet: 2, needed: 5 });
  });

  // OldText / edge
  it('should count one work when one row of the log has 2 retro runs', () => {
    const signals = ['one', 'two'].map((run, i) => signal({ date: AFTER, work: 'x', run, base: 'new', problem: i ? 'slow-ci' : 'other' }));
    const out = fixStates({ fixes: [FIX], log: [{ date: AFTER, work: 'x', findings: 1 }], signals, hasFix: () => true })[0];
    assert.deepEqual([out.state, out.quiet], [CAME_BACK, 0]);
  });

  // OldText / edge
  it('should leave out a problem that the user named when works are counted', () => {
    const asked = signal({ date: AFTER, work: 'asked', asked: true });
    assert.equal(state('BB', { more: [asked] }).state, WATCHING);
  });
});
