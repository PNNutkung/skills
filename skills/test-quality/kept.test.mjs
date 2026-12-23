// Unit tests for kept.mjs (retro of issue #55, P2): which tests are old ones that check the same as before.
//   node --test skills/test-quality/kept.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keptTests } from './kept.mjs';
import { parseTests } from './parse.mjs';

const HEAD = "import { load, save } from './fixtures/data.mjs';\nimport { add, sub } from '../src/a.mjs';\nconst one = () => 1;\nconst two = () => 2;\n";
const OLD = "test('should add when called', () => {\n  const n = one();\n  const want = 2;\n  assert.equal(add(n), want);\n});\n";
/** for each test of the text now: whether it is kept */
const kept = (before, now, lang = 'mjs') => {
  const read = text => parseTests(lang === 'py' ? text : HEAD + text, lang), after = read(now);
  const set = keptTests(before === null ? null : read(before), after);
  return after.tests.map(t => set.has(t));
};
const edit = (from, to) => kept(OLD, OLD.replace(from, to))[0];

// Kill / happy
test('should keep an old test when only its name, a comment or the fixture it calls changed', () => {
  assert.equal(edit('should add', 'should sum'), true);
  assert.equal(edit('  const n', '  // why\n  const n'), true);
  assert.equal(edit('one()', 'two()'), true, 'a helper of the file');
  assert.deepEqual(kept(OLD.replace('one()', 'load()'), OLD.replace('one()', 'save()')), [true], 'an import from fixtures/');
});

// Kill / fail
test('should not keep a test when an assert was edited, added or removed', () => {
  assert.equal(edit(', want)', ', 3)'), false);
  assert.equal(edit('want);\n', 'want);\n  assert.ok(n);\n'), false);
  assert.deepEqual(kept(OLD.replace('want);\n', 'want);\n  assert.ok(n);\n'), OLD), [false]);
  assert.deepEqual(kept(OLD.replace('want)', 'one())'), OLD.replace('want)', 'two())')), [false], 'a fixture in the assert');
});

// Kill / fail
test('should not keep a test when an edit outside its asserts can weaken it', () => {
  assert.equal(edit('want = 2', 'want = add(n)'), false);
  assert.equal(edit('want = 2', 'want = 3'), false);
  assert.equal(edit('  assert', '  if (0) assert'), false);
  assert.equal(edit('one()', 'one'), false);
  assert.equal(edit('one()', 'gone()'), false, 'no fixture of the file');
  assert.deepEqual(kept(OLD.replace('one()', 'gone()'), OLD), [false], 'it was no fixture');
  assert.deepEqual(kept(OLD.replace('one()', 'add(1)'), OLD.replace('one()', 'sub(1)')), [false], 'a source function');
  assert.deepEqual(kept(OLD.replace('one()', 'x.one()'), OLD.replace('one()', 'x.two()')), [false], 'a method');
  assert.deepEqual(kept(OLD.replace('one()', '[one]'), OLD.replace('one()', '[two]')), [false], 'no call');
  assert.deepEqual(kept(OLD.replace('one()', '[one][0](1)'), OLD.replace('one()', '["one"][0](1)')), [false], 'a string');
});

// Kill / fail
test('should not keep a new test when the file is new or the test is a copy of an old one', () => {
  const copy = OLD.replace('should add', 'should sum');
  assert.deepEqual(kept(null, OLD), [false]);
  assert.deepEqual(kept(OLD, OLD + copy), [true, false]);
  assert.deepEqual(kept(OLD, copy + OLD.replace('should add', 'should plus')), [true, false], 'one old test stands for one new name');
  assert.deepEqual(kept(OLD, OLD.replace('one()', 'two()') + OLD), [false, true], 'the same name twice: the unchanged one is the old one');
});

// Kill / fail
test('should not keep a new test when it has the name and the asserts of an old test in another describe', () => {
  const block = (name, fixture) => `describe('${name}', () => {\n${OLD.replace('one', fixture)}});\n`;
  assert.deepEqual(kept(block('a', 'one'), block('a', 'one') + block('b', 'two')), [true, false]);
});

// Kill / fail
test('should not keep a renamed test when a value changed its type or its setup changed too', () => {
  const typed = v => OLD.replace('want = 2', `want = ${v}`), renamed = s => s.replace('should add', 'should sum');
  assert.deepEqual(kept(typed('1'), renamed(typed("'1'"))), [false]);
  assert.deepEqual(kept(OLD, renamed(OLD).replace('one()', 'two()')), [false]);
});

// Kill / edge
test('should keep a test with no assert of its own only when nothing changed', () => {
  const helper = "test('should add when called', () => { one(1); });\n";
  assert.deepEqual(kept(helper, helper), [true]);
  assert.deepEqual(kept(helper, helper.replace('one', 'two')), [false]);
  assert.deepEqual(kept(helper, helper.replace('should add', 'should sum')), [false]);
});

// Kill / edge
test('should not keep a renamed test when its name is a template, which has no plain token', () => {
  const each = "for (const n of [1]) test(`should add ${n} when called`, () => { assert.equal(add(n), 2); });\n";
  assert.deepEqual(kept(each, each.replace('should add', 'should sum')), [false]);
});

// Kill / happy
test('should read pytest tests the same way when the file is Python', () => {
  const py = 'def one():\n    return 1\n\ndef two():\n    return 2\n\ndef test_add():\n    n = one()\n    assert add(n) == 2\n';
  assert.deepEqual(kept(py, py.replace('n = one()', 'n = two()'), 'py'), [true]);
  assert.deepEqual(kept(py, py.replace('test_add', 'test_sum'), 'py'), [true]);
  assert.deepEqual(kept(py, py.replace('== 2', '== 3'), 'py'), [false]);
});
