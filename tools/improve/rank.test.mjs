// Tests for choose.mjs: the order by cost, and the problems that have a merged fix (unit and fuzz; ADR 0050).
// Run: node --test tools/improve/rank.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { choose } from './choose.mjs';
import { URL, signal } from './fixtures/kit.mjs';

const line = (problem, pr, cost, over) => signal({ problem, finding: `F${pr}`, proof: `${URL}/pull/${pr}`, ...(cost && { minutes: cost[0], tokens: cost[1] }), ...over });
/** The problem in 2 pull requests, each with this cost. */
const two = (problem, cost, over) => [line(problem, 1, cost, over), line(problem, 2, cost, over)];
const names = out => [out.pick?.problem, ...out.waiting.map(p => p.problem)];

describe('the order by cost', () => {
  // Score / happy
  it('should pick the problem with the largest share of minutes and tokens when 5 cases are measured', () => {
    const out = choose({ signals: [...two('often', [1, 10]), line('often', 3, [1, 10]), ...two('long', [50, 100])] });
    assert.deepEqual([out.rankBy, out.pick.problem, out.pick.cost], ['cost', 'long', { minutes: 100, tokens: 200, notMeasured: 0 }]);
  });

  // Score / edge
  it('should give both the same weight when minutes and tokens do not agree', () => {
    const rest = [line('rest', 9, [0, 0])];
    assert.equal(choose({ signals: [...two('slow', [40, 0]), ...two('hungry', [10, 1_000_000]), ...rest] }).pick.problem, 'hungry');
    assert.equal(choose({ signals: [...two('slow', [40, 300_000]), ...two('hungry', [10, 1_000_000]), ...rest] }).pick.problem, 'slow');
  });

  // Score / edge
  it('should add all costs when a problem has many cases and lines', () => {
    const many = [1, 2, 3, 4].map(n => line('small', n, [10, 10])), again = line('small', 4, [5, 5], { finding: 'F9' });
    const { pick } = choose({ signals: [...many, again, ...two('big', [20, 20])] });
    assert.deepEqual([pick.problem, pick.times, pick.cost], ['small', 4, { minutes: 45, tokens: 45, notMeasured: 0 }]);
  });

  // NotMeasured / edge
  it('should count no case when Nut only named the problem in an issue', () => {
    const asked = line('named', 7, null, { asked: true });
    assert.deepEqual(choose({ signals: [asked, ...two('a', [5, 50])] }).pick.cost, { minutes: 0, tokens: 0, notMeasured: 0 });
  });

  // Score / edge
  it('should fall back to the count when all measured cases cost nothing', () => {
    assert.equal(choose({ signals: [...two('a', [0, 0]), ...two('b', [0, 0]), line('b', 3, [0, 0])] }).pick.problem, 'b');
  });

  // Score / fail
  it('should not pick a costly problem when the user named another one', () => {
    const out = choose({ signals: [...two('long', [500, 500]), ...two('mid', [5, 5]), line('mid', 3, [5, 5]), line('mine', 4, null, { asked: true })] });
    assert.equal(out.pick.problem, 'mine');
  });

  // Score / edge
  it('should give the same order when the lines are mixed', () => {
    let seed = 3;
    const random = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 200; round++) {
      const signals = Array.from({ length: 14 }, (_, i) => line(`p${random(4)}`, random(5) + 1, random(3) ? [random(90), random(9000)] : null, { finding: `F${i}` }));
      const mixed = signals.map(s => [random(1000), s]).sort((a, b) => a[0] - b[0]).map(([, s]) => s), brief = o => [o.rankBy, o.pick?.problem, o.pick?.cost, names(o)];
      assert.deepEqual(brief(choose({ signals: mixed })), brief(choose({ signals })));
    }
  });
});

describe('a case that was not measured', () => {
  // NotMeasured / happy
  it('should get the middle cost of the measured cases when enough are measured', () => {
    const measured = [[1, 10], [2, 20], [3, 30], [100, 1000], [200, 2000]].map((cost, i) => line('known', i + 1, cost));
    const { pick, waiting } = choose({ signals: [...measured, line('old', 1), line('fine', 1, null, { problem: 'no-problem' })] });
    assert.deepEqual([pick.problem, waiting[0].cost], ['known', { minutes: 3, tokens: 30, notMeasured: 1 }]);
  });

  // NotMeasured / happy
  it('should let a frequent old problem win when its middle costs are the largest sum', () => {
    const measured = [10, 20, 30, 40, 50].map((n, i) => line(`m${i}`, 1, [n, n])), old = [1, 2, 3, 4, 5, 6].map(n => line('old', n));
    assert.deepEqual(choose({ signals: [...measured, ...old] }).pick.cost, { minutes: 180, tokens: 180, notMeasured: 6 });
  });

  // NotMeasured / edge
  it('should take the mean of the 2 middle ones and whole numbers when the number of cases is even', () => {
    const { waiting } = choose({ signals: [line('a', 1, [1, 1]), line('b', 1, [2, 4]), line('c', 1)] });
    assert.deepEqual(waiting.find(p => p.problem === 'c').cost, { minutes: 2, tokens: 3, notMeasured: 1 });
  });

  // NotMeasured / fail
  it('should let the count decide when only 4 cases are measured', () => {
    const four = [...two('long', [500, 500]), ...two('mid', [1, 1])], often = [1, 2, 3].map(n => line('often', n));
    const out = choose({ signals: [...four, ...often] });
    assert.deepEqual([out.rankBy, out.pick.problem, out.pick.cost.notMeasured], ['count', 'often', 3]);
    assert.equal(choose({ signals: [...four, ...often, line('one', 7, [1, 1])] }).rankBy, 'cost');
  });

  // NotMeasured / edge
  it('should show no cost when no case was ever measured', () => assert.ok(!('cost' in choose({ signals: two('a') }).pick)));
});

describe('a problem with a merged fix', () => {
  const page = over => ({ case: 'a', date: '2026-02-01', at: '2026-02-01T10:00:00Z', pr: `${URL}/pull/50`, verdict: 'pass', ...over });
  const fix = (state, over) => ({ problem: 'a', skill: 'alpha', pr: `${URL}/pull/50`, state, quiet: 2, needed: 8, ...over });
  const later = line('a', 60, null, { date: '2026-02-02' });
  const MANY = [1, 2, 3, 4].map(n => line('a', n));

  // Stop / happy
  it('should pick the next problem when the frequent one is watched or solved', () => {
    for (const [state, why] of [['watching', 'watching the merged fix: 2 of 8 quiet works'], ['solved', 'solved: 2 quiet works after the merged fix']]) {
      const out = choose({ signals: [...MANY, ...two('b')], pages: [page()], fixes: [fix(state)] });
      assert.deepEqual([out.pick.problem, out.waiting.map(p => [p.problem, p.why])], ['b', [['a', why]]]);
    }
  });

  // Stop / fail
  it('should not pick it when a work with the old text found it after the merge', () => {
    assert.equal(choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('watching')] }).pick, null);
  });

  // Stop / edge
  it('should pick it when the user names it again', () => {
    const asked = line('a', 61, null, { date: '2026-02-02', asked: true });
    for (const state of ['watching', 'solved']) assert.equal(choose({ signals: [...MANY, asked], pages: [page()], fixes: [fix(state)] }).pick.problem, 'a');
  });

  // Stop / edge
  it('should pick it when it came back, also on the day of the merge', () => {
    const today = line('a', 60, null, { date: '2026-02-01' });
    assert.equal(choose({ signals: [...MANY, today], pages: [page()], fixes: [fix('came back')] }).pick.problem, 'a');
  });

  // Stop / edge
  it('should wait when a round after the fix that came back was put aside', () => {
    const aside = page({ date: '2026-02-01', at: '2026-02-01T11:00:00Z', verdict: 'stopped', pr: 'none' });
    const out = choose({ signals: [...MANY, line('a', 60, null, { date: '2026-02-01' })], pages: [aside, page()], fixes: [fix('came back')] });
    assert.deepEqual([out.pick, out.waiting[0].why], [null, 'tried, and no new proof since']);
  });

  // TwoFails / happy
  it('should list it as a problem that needs code when 2 fixes came back', () => {
    const out = choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('came back'), fix('came back')] });
    assert.deepEqual([out.pick, out.waiting], [null, []]);
    assert.deepEqual(out.needsCode, [{ problem: 'a', skill: 'alpha', times: 5, proof: `${URL}/pull/60`, why: '2 merged fixes came back: Nut decides what comes next' }]);
  });

  // TwoFails / edge
  it('should watch a third fix when Nut asked for it after 2 failed ones', () => {
    const run = last => choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('came back'), fix('came back'), fix(last)] });
    assert.deepEqual([run('watching').needsCode, run('watching').waiting[0].why], [[], 'watching the merged fix: 2 of 8 quiet works']);
    assert.equal(run('came back').needsCode[0].why, '3 merged fixes came back: Nut decides what comes next');
  });

  // Replace / edge
  it('should stay on the skill of the fix when the new case names another skill', () => {
    const other = { ...later, skill: 'beta' }, asked = line('a', 61, null, { date: '2026-02-02', asked: true, skill: 'beta' }), skillOf = (state, ...more) => choose({ signals: [...MANY, other, ...more], pages: [page()], fixes: [fix(state)] });
    assert.equal(skillOf('came back').pick.skill, 'alpha');
    assert.equal(skillOf('came back', asked).pick.skill, 'beta');
    assert.equal(skillOf('watching').waiting[0].skill, 'beta');
    const aside = page({ date: '2026-02-01', at: '2026-02-01T11:00:00Z', verdict: 'stopped', pr: 'none' });
    assert.equal(choose({ signals: [...MANY, other], pages: [page(), aside], fixes: [fix('came back')] }).pick.skill, 'alpha');
  });

  // TwoFails / fail
  it('should give it one more round when only one of 2 fixes came back', () => {
    assert.deepEqual(choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('came back')] }).needsCode, []);
    assert.equal(choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('came back'), fix('watching')] }).waiting.length, 1);
    assert.equal(choose({ signals: [...MANY, later], pages: [page()], fixes: [fix('came back'), fix('came back', { problem: 'b' })] }).pick.problem, 'a');
  });

  // TwoFails / edge
  it('should come back into the queue when the user names it again', () => {
    const asked = line('a', 61, null, { date: '2026-02-02', asked: true });
    assert.equal(choose({ signals: [...MANY, asked], pages: [page()], fixes: [fix('came back'), fix('came back')] }).pick.problem, 'a');
  });
});
