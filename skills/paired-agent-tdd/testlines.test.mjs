// Tests for testlines.mjs (ADR 0019 A12): the test-line patterns shared by tags.mjs and rules/checks/test-names.mjs. Pure, no I/O.
//   node --test testlines.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as lines from './testlines.mjs';
import * as names from '../../rules/checks/test-names.mjs';

const { JS_FILE, PY_FILE, JS_TITLE, PY_NAME, testName, langOf } = lines;

// TagAccepted / happy
test('should give the declared name when a JS line calls test or it with a quoted title', () => {
  const cases = [
    ["test('should add when given two numbers', () => {", 'should add when given two numbers'],
    ['  it("should add when given two numbers", async () => {', 'should add when given two numbers'],
    ["test.only('should run alone when focused', () => {", 'should run alone when focused'],
    ["it.skip('should wait when skipped', () => {", 'should wait when skipped'],
    ["test.each([[1, 2]])('should add %i when given %i', (a, b) => {", 'should add %i when given %i'],
    ['test(`should run ${x} when the flag is on`, () => {', 'should run ${x} when the flag is on'],
  ];
  for (const [line, want] of cases) assert.equal(testName('js', line), want, line);
});

// TagAccepted / happy
test('should give the function name when a Python line defines a test', () => {
  assert.equal(testName('py', 'def test_should_add_when_given_two():'), 'test_should_add_when_given_two');
  assert.equal(testName('py', '    async def test_x(self, tmp_path):'), 'test_x');
  assert.equal(testName('py', 'def test_ac1_happy ():'), 'test_ac1_happy');
});

// TagPlace / edge
test('should give null when the line declares no test', () => {
  const js = ['const x = 1;', "// test('commented out', () => {", "  expect(test('x'))", "describe('should group when nested', () => {", '', "testing('x', () => {"];
  for (const line of js) assert.equal(testName('js', line), null, line);
  const py = ['def helper():', 'class TestThing:', '# def test_x():', 'x = test_y()', '', 'def testx():'];
  for (const line of py) assert.equal(testName('py', line), null, line);
  assert.equal(testName('js', 'def test_x():'), null, 'a Python test line in a JS file is no test');
  assert.equal(testName('py', "test('should a when b', () => {"), null, 'a JS test line in a Python file is no test');
  assert.equal(testName('sh', "test('should a when b', () => {"), null, 'no known language, no test');
});

// TagAccepted / edge
test('should name the language when a file has a JS, TS or Python extension and null otherwise', () => {
  for (const f of ['a.js', 'a.mjs', 'a.cjs', 'a.jsx', 'a.ts', 'a.tsx', 'tests/x.test.mjs', 'src/app.ts']) assert.equal(langOf(f), 'js', f);
  for (const f of ['a.py', 'tests/test_a.py']) assert.equal(langOf(f), 'py', f);
  for (const f of ['a.sh', 'README.md', 'Makefile', 'a.pyc', 'a.json', 'a.mjs.txt']) assert.equal(langOf(f), null, f);
});

test('should keep the file and name patterns of the naming rule when they move to the shared module', () => {
  assert.ok(JS_FILE.test('skills/x/a.test.mjs') && JS_FILE.test('src/__tests__/a.ts') && !JS_FILE.test('src/a.mjs'));
  assert.ok(PY_FILE.test('tests/test_a.py') && PY_FILE.test('a_test.py') && !PY_FILE.test('src/a.py'));
  assert.ok(JS_TITLE.test('should add when given two numbers') && !JS_TITLE.test('adds two numbers'));
  assert.ok(PY_NAME.test('test_should_add_when_given_two') && !PY_NAME.test('test_ac1_happy'));
  assert.ok(PY_NAME.test('test_should_add2_when_given_9') && PY_NAME.test('test_should_x_y9_when_z_8'), 'digits 0-9 in every part');
});

test('should share one pattern object with the naming check when rules/checks/test-names.mjs imports it', () => {
  for (const k of ['JS_FILE', 'PY_FILE', 'JS_TITLE', 'PY_NAME']) assert.equal(names[k], lines[k], `${k} is the same object, not a copy`);
  assert.equal(typeof names.declares, 'function');
  assert.equal(typeof names.badNames, 'function');
});
