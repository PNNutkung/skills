// Unit tests for allow.mjs (ADR 0028 A7, A20, DoD Allow): the `// allow: <check> <id>` opt-out tag and the ids an ADR makes valid. Pure, no I/O.
//   node --test skills/test-quality/allow.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CHECKS, allowTags, allowedAt, badTags, validIds } from './allow.mjs';
import { parseTests } from './parse.mjs';

const src = (...lines) => lines.join('\n');
const ADR = src(
  '# 28. Something',
  '## Decision',
  '### A6: How does the check find order-coupled UI tests?',
  'Answer: B',
  '- [ ] NotAnId (happy, fail, edge): text outside the DoD section',
  '### A12: Backward compatibility?',
  '## Definition of done',
  '<!-- dod: written by dod.mjs adr -->',
  '- [ ] Order (happy, fail, edge): a UI test that asserts order fails (A6)',
  '- [x] AC3 (happy): the table is sorted (A12)',
  '- feature flag: PTDD_X (A11)',
  '',
  '## Notes',
  '- [ ] Later (happy): after the DoD section',
);

describe('valid ids from the ADR', () => {
  // Allow / happy
  it('should give the DoD item ids and the answer ids when an ADR has both', () => {
    assert.deepEqual([...validIds([ADR])].sort(), ['A12', 'A6', 'AC3', 'Order']);
  });

  // Allow / happy
  it('should read table rows and join the ids of many ADRs when the DoD is a table', () => {
    const table = src('## Definition of done', '', '| Id | Item |', '|---|---|', '| Sorted | the list is sorted |', '| Ver | the API version is 2 |');
    assert.deepEqual([...validIds([table, '### A3: x?'])].sort(), ['A3', 'Sorted', 'Ver']);
  });

  // Allow / edge
  it('should give no ids when there is no ADR or the ADR has no DoD and no answers', () => {
    assert.deepEqual([...validIds([])], []);
    assert.deepEqual([...validIds(['# Title\n\nA7 is mentioned in text only.\n- [ ] X (happy): no DoD heading'])], []);
    assert.deepEqual([...validIds([undefined, 42])], []);
  });
});

describe('reading allow tags', () => {
  // Allow / happy
  it('should give each tag with its check, id and line when JS and Python comments hold tags', () => {
    const js = parseTests(src('// allow: order AC3', "test('should a when b', () => {", '  expect(f()).toBe(1); // allow: Pin A6', '});', '/* allow: Kill A12 */'), 'js');
    assert.deepEqual(allowTags(js), [
      { check: 'Order', id: 'AC3', line: 1, known: true },
      { check: 'Pin', id: 'A6', line: 3, known: true },
      { check: 'Kill', id: 'A12', line: 5, known: true },
    ]);
    const py = parseTests(src('# allow: noassert A6', 'def test_should_a_when_b():', '    run()'), 'py');
    assert.deepEqual(allowTags(py), [{ check: 'NoAssert', id: 'A6', line: 1, known: true }]);
  });

  // Allow / edge
  it('should mark the tag unknown when it names no known check and skip comments that are no tags', () => {
    const p = parseTests(src('// allow: everything A6', '// we allow: nothing here', "const s = '// allow: Order A6';", '// allow: Order'), 'js');
    // retro P5: '// allow: Order' with no id is a near miss of a known check, kept so badTags can name it; it allows nothing
    assert.deepEqual(allowTags(p), [{ check: 'everything', id: 'A6', line: 1, known: false }, { check: 'Order', id: '', line: 4, known: true, near: true }]);
    assert.ok(CHECKS.includes('Order') && CHECKS.includes('Ignore') && CHECKS.includes('AllowId') === false);
  });
});

describe('where a tag counts', () => {
  const p = parseTests(src(
    '// allow: Order AC3',        // 1
    '// AC3 / happy',             // 2
    "test('should a when b', () => {", // 3
    '  expect(f()).toBe(1); // allow: Pin A6', // 4
    '  // allow: Copy A6',         // 5
    '  expect(g()).toBe(7);',      // 6
    '});',                         // 7
    '// allow: Taut A6',           // 8
    '',                            // 9
    "test('should c when d', () => { expect(h()).toBe(2); });", // 10
  ), 'js');
  const valid = new Set(['AC3', 'A6']);

  // Allow / happy
  it('should allow a check when a valid tag sits in the comment block above the line or at the end of it', () => {
    assert.equal(allowedAt(p, 3, 'Order', valid), true, 'above the test, past a DoD tag line');
    assert.equal(allowedAt(p, 4, 'Pin', valid), true, 'at the end of the assert line');
    assert.equal(allowedAt(p, 6, 'Copy', valid), true, 'on the line above the assert');
    assert.equal(allowedAt(p, 3, 'order', valid), true, 'the check name is not case sensitive');
  });

  // Allow / fail
  it('should not allow a check when the tag names another check, an invalid id or sits past a blank or code line', () => {
    assert.equal(allowedAt(p, 3, 'Pin', valid), false, 'another check');
    assert.equal(allowedAt(p, 3, 'Order', new Set(['A6'])), false, 'the id is not valid');
    assert.equal(allowedAt(p, 10, 'Taut', valid), false, 'a blank line breaks the block');
    assert.equal(allowedAt(p, 6, 'Pin', valid), false, 'a code line breaks the block');
    assert.equal(allowedAt(p, 3, 'Order', undefined), false, 'no valid ids at all');
  });

  // Allow / fail
  it('should report AllowId when a tag on a changed line has an unknown id or check', () => {
    const q = parseTests(src('// allow: Order AC9', '// allow: magic A6', '// allow: Pin A6', "test('should a when b', () => {});"), 'js');
    const f = badTags({ file: 'a.test.js', parsed: q, valid, changed: null });
    assert.deepEqual(f.map(x => [x.check, x.file, x.line]), [['AllowId', 'a.test.js', 1], ['AllowId', 'a.test.js', 2]]);
    assert.match(f[0].message, /AC9/);
    assert.match(f[1].message, /magic/);
    assert.match(f[0].fix, /DoD item id|answer id/);
  });

  // Scope / edge
  it('should not report a bad tag when its line is not changed', () => {
    const q = parseTests(src('// allow: Order AC9', '// allow: Order AC8'), 'js');
    assert.deepEqual(badTags({ file: 'a.test.js', parsed: q, valid, changed: new Set([2]) }).map(x => x.line), [2]);
  });
});

// P5: '# allow: NoData A30 (reason)' did not match the tag form and was ignored with no word; it cost a full gate run to find
describe('a near-miss allow tag', () => {
  const valid = new Set(['A30', 'AC3']);

  // P5 / fail
  it('should report AllowTag with the bare form as the fix when a known check tag has a reason after the id', () => {
    const q = parseTests(src('// allow: Order AC3 (the API returns them sorted)', "test('should a when b', () => {});"), 'js');
    const f = badTags({ file: 'a.test.js', parsed: q, valid, changed: null });
    assert.deepEqual(f.map(x => [x.check, x.line]), [['AllowTag', 1]]);
    assert.match(f[0].message, /allow tag for Order is not in the bare form "allow: Order <id>" \(it has "AC3 \(the API returns them sorted\)"\), so it is ignored/);
    assert.match(f[0].fix, /put the reason on its own comment line/);
    assert.equal(allowedAt(q, 2, 'Order', valid), false, 'a near miss allows nothing');
  });

  // P5 / edge
  it('should report AllowTag when a Python tag has a reason or no id, and nothing when the tag is bare or names no check', () => {
    const py = parseTests(src('# allow: NoData A30 (no Python coverage tool)', '# allow: Skip', '# allow: Order AC3', '# allow: whatever you like', 'def test_should_a_when_b():', '    assert f() == 1'), 'py');
    assert.deepEqual(badTags({ file: 'test_a.py', parsed: py, valid, changed: null }).map(x => [x.check, x.line]), [['AllowTag', 1], ['AllowTag', 2]]);
  });

  // P5 / edge
  it('should not report a near-miss tag when its line is not changed', () => {
    const q = parseTests(src('// allow: Order AC3 because', '// allow: Order AC3 since'), 'js');
    assert.deepEqual(badTags({ file: 'a.test.js', parsed: q, valid, changed: new Set([2]) }).map(x => [x.check, x.line]), [['AllowTag', 2]]);
  });
});

// Issue 171: the kill check reads a Kill tag only right above its test, and it runs after the whole mutation gate
describe('a Kill tag with no test under it', () => {
  const valid = new Set(['A6']);
  const bad = (lang, changed, ...lines) => badTags({ file: 'a.test.js', parsed: parseTests(src(...lines), lang), valid, changed });

  // Allow / fail
  it('should report AllowTag when a Kill tag stands above a loop, a blank line or a describe', () => {
    const f = bad('js', null, '// allow: Kill A6', "for (const x of ['a', 'b']) {", '  it(`should ${x} when y`, () => { assert.equal(f(x), 1); });', '}', '',
      '// allow: Kill A6', '', "it('should a when b', () => { assert.equal(f(), 1); });", '// allow: Kill A6', "describe('d', () => {", "  it('should c when d', () => { assert.equal(f(), 1); });", '});');
    assert.deepEqual(f.map(x => [x.check, x.line]), [['AllowTag', 1], ['AllowTag', 6], ['AllowTag', 9]]);
    assert.equal(f[0].message, 'allow tag for Kill A6 has no test right under it, so it is ignored');
    assert.match(f[0].fix, /right above its test \(inside a loop, not above the loop; in Python above the first decorator\)/);
  });

  // Allow / happy
  it('should report nothing when the Kill tag is in the comment block right above its test', () => {
    assert.deepEqual(bad('js', null, "for (const x of ['a', 'b']) {", '  // allow: Kill A6', '  // AC1 / happy', '  it(`should ${x} when y`, () => { assert.equal(f(x), 1); });', '}'), []);
    assert.deepEqual(bad('py', null, '# allow: Kill A6', '@pytest.mark.slow', 'def test_should_a_when_b():', '    assert f() == 1'), []);
  });

  // Allow / edge
  it('should not report a misplaced Kill tag when its id is unknown, its check is another one or its line did not change', () => {
    const loop = ["for (const x of ['a']) {", '  it(`should ${x} when y`, () => { assert.equal(f(x), 1); });', '}'];
    assert.deepEqual(bad('js', null, '// allow: Kill A9', ...loop).map(x => x.check), ['AllowId']);
    assert.deepEqual(bad('js', null, '// allow: Order A6', ...loop), []);
    assert.deepEqual(bad('js', new Set([2]), '// allow: Kill A6', ...loop), []);
  });
});
