// Unit tests for kept.mjs (retro of issue #55, P2): which tests are old ones that check the same as before.
//   node --test skills/test-quality/kept.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keptTests } from './kept.mjs';
import { parseTests } from './parse.mjs';

const HEAD = "import { load, save } from './fixtures/data.mjs';\nimport { add, sub } from '../src/a.mjs';\nimport { half, most } from '../src/app-config.mjs';\nconst one = () => 1;\nconst two = () => 2;\n";
const OLD = "test('should add when called', () => {\n  const n = one();\n  const want = 2;\n  assert.equal(add(n), want);\n});\n";
const PY = 'def one():\n    return 1\n\ndef test_add():\n    n = one()\n    assert add(n) == 2\n';
/** for each test of the text now: whether it is kept */
const kept = (before, now, lang = 'mjs') => {
  const read = text => parseTests(lang === 'py' ? text : HEAD + text, lang), after = read(now);
  const set = keptTests(before === null ? null : read(before), after);
  return after.tests.map(t => set.has(t));
};
const edit = (from, to) => kept(OLD, OLD.replace(from, to))[0];

const WITH_FIXTURE = "test('should add when called', async () => {\n  const fx = await one({ a: 1 });\n  assert.equal(add(fx.n), 2);\n});\n";

// Kill / happy
test('should keep an old test when only its name, a comment or its layout changed', () => {
  assert.equal(edit('should add', 'should sum'), true);
  assert.equal(edit('  const n', '  // why\n    const n'), true);
});

// Kill / happy
test('should keep an old test when only the call that sets up its fixture changed', () => {
  assert.deepEqual(kept(WITH_FIXTURE, WITH_FIXTURE.replace('one(', 'two(')), [true], 'a helper of the file');
  assert.deepEqual(kept(WITH_FIXTURE.replace('await one(', 'load('), WITH_FIXTURE.replace('await one(', 'save(')), [true], 'an import from fixtures/');
});

// Kill / fail
test('should not keep a test when an assert was edited, added or removed', () => {
  assert.equal(edit(', want)', ', 3)'), false);
  assert.equal(edit('want);\n', 'want);\n  assert.ok(n);\n'), false);
  assert.deepEqual(kept(OLD.replace('want);\n', 'want);\n  assert.ok(n);\n'), OLD), [false]);
});

// Kill / fail
test('should not keep a test when an edit outside its asserts can weaken it', () => {
  for (const [from, to] of [['want = 2', 'want = add(n)'], ['want = 2', 'want = 3'], ['  assert', '  if (0) assert'], ['one()', 'one']]) assert.equal(edit(from, to), false, to);
  const row = `for (const v of [1]) ${OLD}`;
  assert.deepEqual(kept(row, row.replace('[1]', '[1, 2]')), [false], 'a row on the first line of the test');
});

// Kill / fail
test('should not keep a test when the swapped call is no fixture that gives a handle', () => {
  const swap = (from, to, base = WITH_FIXTURE) => kept(base.replace('await one(', from), base.replace('await one(', to))[0];
  assert.equal(edit('one()', 'two()'), false, 'the test uses the result as a value');
  assert.equal(swap('one(', 'gone('), false, 'the new one is no fixture of the file');
  assert.equal(swap('gone(', 'one('), false, 'the old one was none');
  assert.equal(swap('add(', 'sub('), false, 'a source function');
  assert.equal(swap('half(', 'most('), false, 'a source with config in its name');
  assert.equal(swap('x.one(', 'x.two('), false, 'a method');
  assert.equal(swap('one || (', 'two || ('), false, 'no call');
  const plain = WITH_FIXTURE.replace('  assert', '  one(1);\n  assert');
  assert.deepEqual(kept(plain, plain.replace('one(1)', 'two(1)')), [false], 'nothing takes the result');
  const reassigned = WITH_FIXTURE.replace('const fx', 'let fx');
  assert.deepEqual(kept(reassigned, reassigned.replace('one(', 'two(')), [false], 'not a const');
});

// Kill / fail
test('should not keep a new test when the file is new or the test is a copy of an old one', () => {
  const copy = OLD.replace('should add', 'should sum');
  assert.deepEqual(kept(null, OLD), [false]);
  assert.deepEqual(kept(OLD, OLD + copy), [true, false]);
  assert.deepEqual(kept(OLD, copy + OLD.replace('should add', 'should plus')), [true, false], 'one old test stands for one new name');
  assert.deepEqual(kept(OLD, OLD.replace('want = 2', 'want = 3') + OLD), [false, true], 'the same name twice: the unchanged one is the old one');
});

// Kill / fail
test('should not keep a new test when it has the name and the asserts of an old test in another describe', () => {
  const block = (name, value) => `describe('${name}', () => {\n${OLD.replace('want = 2', `want = ${value}`)}});\n`;
  assert.deepEqual(kept(block('a', 2), block('a', 2) + block('b', 3)), [true, false]);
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
test('should keep an old pytest test when only its name or a comment changed', () => {
  assert.deepEqual(kept(PY, PY.replace('test_add', 'test_sum'), 'py'), [true]);
  assert.deepEqual(kept(PY, PY.replace('one()', 'one()  # why\n    # more'), 'py'), [true]);
});

// Kill / fail
test('should not keep a pytest test when a value, a string prefix or an indent changed', () => {
  const nested = PY.replace('    assert', '    for i in []:\n        pass\n\n\n    assert');
  assert.deepEqual(kept(PY, PY.replace('== 2', '== 3'), 'py'), [false]);
  assert.deepEqual(kept(PY.replace('== 2', '== "a"'), PY.replace('== 2', '== b"a"'), 'py'), [false]);
  assert.deepEqual(kept(nested, nested.replace('    assert', '        assert'), 'py'), [false], 'the assert moved into the loop');
});
