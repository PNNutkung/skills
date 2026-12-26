// Tests for refresh.mjs: the days of the refreshes, and which case moves or goes (pure; ADR 0048).
// Run: node --test tools/exam/refresh.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { byAge, openSkills, parseDays, surplus } from './refresh.mjs';

const c = (name, age) => ({ name, age });

describe('refresh.mjs', () => {
  // RefreshMove / edge
  it('should put the oldest case first and use the name when the age is the same', () => {
    assert.deepEqual(byAge([c('b', 2), c('d', 1), c('a', 2), c('c', 3)]).map(x => x.name), ['d', 'a', 'b', 'c']);
  });

  // PracticeMax / happy
  it('should name the oldest cases over 5 when none is kept', () => {
    const six = ['f', 'e', 'd', 'c', 'b', 'a'].map((n, i) => c(n, i));
    assert.deepEqual(surplus(six, []).map(x => x.name), ['f']);
    assert.deepEqual(surplus([...six, c('g', 0)], []).map(x => x.name), ['f', 'g']);
  });

  // PracticeMax / fail
  it('should never name a kept case when the skill has too many', () => {
    const six = ['f', 'e', 'd', 'c', 'b', 'a'].map((n, i) => c(n, i));
    assert.deepEqual(surplus(six, ['f', 'e']).map(x => x.name), ['d']);
    assert.deepEqual(surplus(six, six.map(x => x.name)), []);
  });

  // PracticeMax / edge
  it('should name nothing when the skill has 5 cases or fewer', () => {
    assert.deepEqual([surplus(['a', 'b', 'c', 'd', 'e'].map(n => c(n, 1)), []), surplus([], [])], [[], []]);
  });

  // RefreshDue / fail
  it('should refuse the days when the file is broken', () => {
    assert.deepEqual(parseDays('{"version":1,"skills":{"alpha":"2026-03-01"}}'), { alpha: '2026-03-01' });
    assert.deepEqual(parseDays(null), {});
    for (const text of ['', '{', '[]', 'null', '{"version":2,"skills":{}}', '{"version":1}', '{"version":1,"skills":[]}', '{"version":1,"skills":{"a":"2026-3-1"}}', '{"version":1,"skills":{"a":"2026-13-01"}}', '{"version":1,"skills":{"a":20260301}}']) assert.throws(() => parseDays(text), /refresh\.json on main is broken|refresh\.json is broken/, text);
  });

  // RefreshPick / edge
  it('should leave no place open when more skills than 5 had a refresh', () => {
    const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g'], days = Object.fromEntries(names.slice(0, 6).map(n => [n, '2026-03-01']));
    assert.deepEqual(openSkills(names, days, '2026-03'), { left: 0, open: ['g'] });
    assert.deepEqual(openSkills(['a', 'b'], { a: '2026-03-31' }, '2026-03'), { left: 1, open: ['b'] });
  });
});
