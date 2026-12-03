// Tests for the tagged set of checkMatrix and closure (ADR 0019 A1, A8, A12): a row counts when its name holds its id OR its file::test::dod::kind key is tagged.
//   node --test gates.tags.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkMatrix, closure } from './gates.mjs';

const FILE = 'tests/a.test.mjs', files = [FILE];
const items = [{ id: 'AC1', kinds: ['happy', 'fail'] }];
const row = (dod, kind, name) => ({ dod, kind, test: name, file: FILE });
const key = r => `${r.file}::${r.test}::${r.dod}::${r.kind}`;
const NO_ID = 'test name must carry its DoD id set apart by non-alphanumerics (test_ac1_happy)';
const happy = row('AC1', 'happy', 'should add when given two numbers'), fail = row('AC1', 'fail', 'should throw when the input is empty');

// TagAccepted / happy
test('should accept a row whose name has no id when its key is in the tagged set', () => {
  const r = checkMatrix(items, [happy, fail], files, new Set([key(happy), key(fail)]));
  assert.deepEqual([r.missing, r.bad, r.good], [[], [], [happy, fail]]);
});

// TagAccepted / fail
test('should refuse the row with the same reason as before when no tagged set is given', () => {
  for (const tagged of [undefined, null]) {
    const r = checkMatrix(items, [happy], files, tagged);
    assert.deepEqual(r.bad, [{ row: happy, why: NO_ID }], String(tagged));
    assert.deepEqual(r.missing, [{ dod: 'AC1', kind: 'happy' }, { dod: 'AC1', kind: 'fail' }]);
  }
});

// TagAccepted / edge
test('should refuse the row when the tagged set holds the test for another pair or another file', () => {
  const tagged = new Set([key({ ...happy, kind: 'fail' }), key({ ...happy, file: 'tests/b.test.mjs' }), key({ ...happy, dod: 'AC2' })]);
  assert.deepEqual(checkMatrix(items, [happy], files, tagged).bad, [{ row: happy, why: NO_ID }]);
});

// OldNames / happy
test('should still accept a row whose name carries the id when a tagged set is given', () => {
  const old = row('AC1', 'happy', 'test_ac1_happy');
  assert.deepEqual(checkMatrix(items, [old], files, new Set()).good, [old]);
  assert.deepEqual(checkMatrix(items, [old], files, new Set([key(fail)])).good, [old]);
});

// OnePair / fail
test('should let one tagged test stand for one pair only when it is claimed for two', () => {
  const twice = { ...happy, kind: 'fail' };
  const r = checkMatrix(items, [happy, twice], files, new Set([key(happy), key(twice)]));
  assert.deepEqual(r.good, [happy]);
  assert.equal(r.bad.length, 1);
  assert.match(r.bad[0].why, /^test should add when given two numbers already stands for AC1\/happy$/);
});

const plan = { dod: [{ id: 'AC1', text: 'add', source: 'assumed', kinds: ['happy', 'fail'] }], groups: [{ id: 'a', tests: files, src: ['src/a.mjs'], dod: ['AC1'], after: [] }] };
const red = { a: { [FILE]: 'fails' } }, green = { a: { [FILE]: 'exercises-change' } };

// TagAnchor / happy
test('should close the pairs of tagged rows when closure is given the tagged set', () => {
  const c = closure(plan, { a: [happy, fail] }, red, green, { a: true }, new Set([key(happy), key(fail)]));
  assert.deepEqual([c.covered, c.total, c.gaps], [2, 2, []]);
  assert.deepEqual(c.items[0].kinds.happy, { status: 'covered', tests: ['should add when given two numbers'] });
});

// TagAnchor / fail
test('should leave the pairs of untagged rows missing when closure gets no tagged set', () => {
  const c = closure(plan, { a: [happy, fail] }, red, green, { a: true });
  assert.deepEqual([c.covered, c.gaps], [0, ['AC1/happy: missing', 'AC1/fail: missing']]);
});

// TagAnchor / edge
test('should not credit a tagged row when its file did not fail at RED', () => {
  const c = closure(plan, { a: [happy, fail] }, { a: { [FILE]: 'passes-already' } }, green, { a: true }, new Set([key(happy), key(fail)]));
  assert.deepEqual([c.covered, c.gaps], [0, ['AC1/happy: unproven', 'AC1/fail: unproven']]);
});
