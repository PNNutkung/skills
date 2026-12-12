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
    assert.deepEqual(allowTags(p), [{ check: 'everything', id: 'A6', line: 1, known: false }]);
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
