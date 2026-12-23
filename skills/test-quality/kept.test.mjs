// Unit tests for kept.mjs (retro of issue #55, P2): which edited tests are old ones that check the same as before.
//   node --test skills/test-quality/kept.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertsKept } from './kept.mjs';
import { parseTests } from './parse.mjs';

const OLD = "test('should add when called', () => {\n  const n = one();\n  assert.equal(add(n), 2);\n});\n";
/** assertsKept for the last test of the text now */
const kept = (before, now, lang = 'mjs') => {
  const after = parseTests(now, lang);
  return assertsKept(before === null ? null : parseTests(before, lang), after, after.tests.at(-1));
};

// Kill / happy
test('should keep an old test when only its setup or a comment changed', () => {
  assert.equal(kept(OLD, OLD.replace('one()', 'two()')), true);
  assert.equal(kept(OLD, OLD.replace('  const', '  // why\n  const')), true);
});

// Kill / happy
test('should keep an old test when only its name changed', () => {
  assert.equal(kept(OLD, OLD.replace('should add', 'should sum')), true);
});

// Kill / fail
test('should not keep a test when an assert was edited, added or removed', () => {
  assert.equal(kept(OLD, OLD.replace(', 2)', ', 3)')), false);
  assert.equal(kept(OLD, OLD.replace('2);\n', '2);\n  assert.ok(n);\n')), false);
  assert.equal(kept(OLD.replace('2);\n', '2);\n  assert.ok(n);\n'), OLD), false);
});

// Kill / fail
test('should not keep a new test when the file is new or the test copies an old one that is still there', () => {
  assert.equal(kept(null, OLD), false);
  assert.equal(kept(OLD, OLD + OLD.replace('should add', 'should sum')), false);
});

// Kill / fail
test('should not keep a test when both its name and its setup changed', () => {
  assert.equal(kept(OLD, OLD.replace('should add', 'should sum').replace('one()', 'two()')), false);
});

// Kill / edge
test('should not keep a test when it has no assert of its own', () => {
  const helper = "test('should add when called', () => { check(1); });\n";
  assert.equal(kept(helper, helper.replace('check(1)', 'check(2)')), false);
});

// Kill / edge
test('should not keep a renamed test when a name is a template, which has no plain token', () => {
  const each = "for (const n of [1]) test(`should add ${n} when called`, () => { assert.equal(add(n), 2); });\n";
  assert.equal(kept(each, each.replace('should add', 'should sum')), false);
});

// Kill / edge
test('should keep a test when one of two old tests of the same name has the same asserts', () => {
  const other = OLD.replace(', 2)', ', 9)');
  assert.equal(kept(OLD + other, OLD.replace('one()', 'two()')), true);
});

// Kill / happy
test('should keep an old pytest test when only its name or its setup changed', () => {
  const py = 'def test_add():\n    n = one()\n    assert add(n) == 2\n';
  assert.equal(kept(py, py.replace('one()', 'two()'), 'py'), true);
  assert.equal(kept(py, py.replace('test_add', 'test_sum'), 'py'), true);
  assert.equal(kept(py, py.replace('== 2', '== 3'), 'py'), false);
});
