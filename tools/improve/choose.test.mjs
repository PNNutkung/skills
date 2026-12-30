// Tests for choose.mjs: which problem comes next (unit and fuzz; ADR 0040).
// Run: node --test tools/improve/choose.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { choose } from './choose.mjs';

const URL = 'https://github.com/PNNutkung/skills';
const line = (problem, pr, over) => ({ date: '2026-01-02', work: 'w', finding: 'F1', skill: 'alpha', problem, fix: 'text', text: `${problem} in ${pr}`, proof: `${URL}/pull/${pr}`, ...over });
const page = (problem, over) => ({ case: problem, date: '2026-02-01', pr: `${URL}/pull/50`, ...over });
const picked = (...signals) => choose({ signals }).pick?.problem ?? null;

describe('the problem that counts', () => {
  // Pick / happy
  it('should pick the most frequent problem when several were seen in 2 pull requests', () => {
    const { pick, needsCode, waiting } = choose({ signals: [line('a', 1), line('a', 2), line('b', 1), line('b', 2), line('b', 3)] });
    assert.deepEqual(pick, { problem: 'b', skill: 'alpha', fix: 'text', times: 3, date: '2026-01-02', seen: [1, 2, 3].map(n => ({ text: `b in ${n}`, proof: `${URL}/pull/${n}` })) });
    assert.deepEqual([needsCode, waiting], [[], []]);
  });

  // Pick / happy
  it('should pick a problem of one pull request when the user corrected or named it', () => {
    assert.equal(picked(line('a', 1, { corrected: true })), 'a');
    assert.equal(picked(line('a', 1, { asked: true })), 'a');
  });

  // Pick / happy
  it('should pick the problem that the user named when another one is more frequent', () => {
    assert.equal(picked(line('a', 1), line('a', 2), line('b', 3, { asked: true })), 'b');
  });

  // Pick / edge
  it('should pick the most frequent problem when the user corrected another one but did not name it', () => {
    assert.equal(picked(line('a', 1), line('a', 2), line('b', 3, { corrected: true })), 'a');
  });

  // Pick / edge
  it('should pick the most frequent problem when a round already tried the one that the user named', () => {
    const signals = [line('a', 1), line('a', 2), line('a', 5), line('b', 3, { asked: true }), line('b', 4, { date: '2026-03-01' })];
    assert.equal(choose({ signals, pages: [page('b')] }).pick.problem, 'a');
  });

  // Pick / fail
  it('should not pick a problem when one pull request has it two times', () => {
    const out = choose({ signals: [line('a', 1), line('a', 1, { finding: 'F2' })] });
    assert.equal(out.pick, null);
    assert.deepEqual(out.waiting, [{ problem: 'a', skill: 'alpha', times: 1, proof: `${URL}/pull/1`, why: 'seen in one pull request' }]);
  });

  // Pick / edge
  it('should take the newest date and then the name when problems are equally frequent', () => {
    const two = (name, date) => [line(name, 1), line(name, 2, { date })];
    assert.equal(picked(...two('a', '2026-01-03'), ...two('b', '2026-01-04')), 'b');
    assert.equal(picked(...two('b', '2026-01-04'), ...two('a', '2026-01-04')), 'a');
  });

  // Pick / edge
  it('should give the same order when the lines are mixed', () => {
    let seed = 7;
    const random = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 200; round++) {
      const signals = Array.from({ length: 12 }, (_, i) => line(`p${random(4)}`, random(4) + 1, { finding: `F${i}`, date: `2026-01-0${random(5) + 1}` }));
      const mixed = signals.map(s => [random(1000), s]).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
      const brief = r => [r.pick?.problem, r.pick?.times, r.waiting];
      assert.deepEqual(brief(choose({ signals: mixed })), brief(choose({ signals })));
      const top = choose({ signals }).pick, times = name => new Set(signals.filter(s => s.problem === name).map(s => s.proof)).size;
      for (const name of new Set(signals.map(s => s.problem))) assert.ok(times(name) < 2 || times(name) <= top.times);
    }
  });
});

describe('a round with nothing to do', () => {
  // PickNone / happy
  it('should pick nothing when there is no signal', () => assert.deepEqual(choose({ signals: [] }), { pick: null, needsCode: [], waiting: [], rankBy: 'count' }));

  // PickNone / edge
  it('should leave out a finding when it says that there is no problem', () => {
    assert.deepEqual(choose({ signals: [line('no-problem', 1), line('no-problem', 2, { skill: 'none', fix: 'code' })] }), { pick: null, needsCode: [], waiting: [], rankBy: 'count' });
  });
});

describe('a problem that needs code', () => {
  // PickCode / happy
  it('should list a problem and not pick it when its fix is code', () => {
    const out = choose({ signals: [line('a', 1, { fix: 'code' }), line('a', 2, { fix: 'code' }), line('b', 1), line('b', 2)] });
    assert.equal(out.pick.problem, 'b');
    assert.deepEqual(out.needsCode, [{ problem: 'a', skill: 'alpha', times: 2, proof: `${URL}/pull/2` }]);
  });

  // PickCode / fail
  it('should not pick a code problem when the user corrected it', () => {
    const out = choose({ signals: [line('a', 1, { fix: 'code', corrected: true })] });
    assert.deepEqual([out.pick, out.needsCode.length, out.waiting], [null, 1, []]);
  });

  // PickCode / edge
  it('should follow the newest line when the lines of a problem do not agree', () => {
    const old = line('a', 1, { fix: 'code', skill: 'none' });
    assert.equal(picked(line('a', 2, { date: '2026-01-03' }), old), 'a');
    assert.equal(picked(old, line('a', 2)), 'a', 'the last line of the same day');
    assert.equal(picked(line('a', 2), old), null);
    assert.equal(choose({ signals: [line('a', 1), line('a', 2, { skill: 'none' })] }).needsCode[0].skill, 'none');
  });
});

describe('a problem that was tried', () => {
  const seen = [line('a', 1), line('a', 2)];
  const after = over => choose({ signals: [...seen, line('a', 60, { date: '2026-02-02', ...over })], pages: [page('a')] });

  // PickTried / happy
  it('should pick it again when a later signal comes from another pull request', () => assert.equal(after().pick.problem, 'a'));

  // PickTried / fail
  it('should wait when no signal came after the page', () => {
    const out = choose({ signals: seen, pages: [page('a')] });
    assert.equal(out.pick, null);
    assert.equal(out.waiting[0].why, 'tried, and no new proof since');
  });

  // PickTried / edge
  it('should wait when the new signal is of the day of the page or of the pull request of the round', () => {
    assert.equal(after({ date: '2026-02-01' }).pick, null);
    assert.equal(after({ proof: `${URL}/pull/50` }).pick, null);
  });

  // PickTried / fail
  it('should wait when the newer signal has a proof that was there before the page', () => {
    assert.equal(after({ proof: `${URL}/pull/2` }).pick, null);
    const sameDay = line('a', 3, { date: '2026-02-01' });
    assert.equal(choose({ signals: [...seen, sameDay, line('a', 3, { date: '2026-02-02' })], pages: [page('a')] }).pick, null, 'a proof of the day of the page');
  });

  // PickTried / edge
  it('should look at the last page when a problem was tried two times', () => {
    const pages = [page('a', { date: '2026-02-03' }), page('a')], signals = [...seen, line('a', 60, { date: '2026-02-02' })];
    assert.equal(choose({ signals, pages }).pick, null);
    assert.equal(choose({ signals, pages: [page('other', { date: '2026-02-03' })] }).pick.problem, 'a');
  });
});
