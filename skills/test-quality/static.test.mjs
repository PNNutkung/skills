// Unit tests for static.mjs checkStatic (ADR 0028 Interface): the value checks Taut, Trivial, Pin, Copy and NoAssert, one level of Alias, Scope and
// the allow tag. Pure, no I/O.
//   node --test skills/test-quality/static.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkStatic } from './static.mjs';
import { parseTests } from './parse.mjs';

const src = (...lines) => lines.join('\n');
const run = (text, { lang = 'js', file = 'a.test.js', changed = null, sourceConsts = {}, allow } = {}) =>
  checkStatic({ file, parsed: parseTests(text, lang), changed, sourceConsts, allow });
const ids = findings => findings.map(f => [f.check, f.line]);

describe('a tautology on test-local values', () => {
  // Taut / fail
  it('should report Taut with file, line, test name and fix when the actual value is a test-local constant', () => {
    const f = run(src(
      'const NUM = 5;',
      "test('should be five when the constant is five', () => {",
      '  expect(NUM).toBe(5);',
      '});',
    ));
    assert.deepEqual(ids(f), [['Taut', 3]]);
    assert.equal(f[0].file, 'a.test.js');
    assert.match(f[0].message, /should be five when the constant is five/);
    assert.match(f[0].fix, /code under test/);
  });

  // Taut / fail
  it('should report Taut when a const in the test body or a Python constant holds the value', () => {
    assert.deepEqual(ids(run(src("test('should a when b', () => {", '  const x = 2 + 3;', '  assert.equal(x, 5);', '});'))), [['Taut', 3]]);
    assert.deepEqual(ids(run(src('NUM = 5', 'def test_should_a_when_b():', '    assert NUM == 5'), { lang: 'py', file: 'test_a.py' })), [['Taut', 3]]);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    x = "a"', '    assert x == "a"'), { lang: 'py', file: 'test_a.py' })), [['Taut', 3]]);
  });

  // Taut / happy
  it('should report nothing when the actual value comes from a call into the code', () => {
    assert.deepEqual(run(src("test('should a when b', () => {", '  expect(add(2, 3)).toBe(5);', '  const r = add(1, 1);', '  expect(r).toBe(2);', '});')), []);
    assert.deepEqual(run(src('def test_should_a_when_b():', '    r = add(1, 1)', '    assert r == 2'), { lang: 'py', file: 'test_a.py' }), []);
    assert.deepEqual(run(src('def test_should_a_when_b():', '    assert f"{run()}" == "5"'), { lang: 'py', file: 'test_a.py' }), []);
  });

  // Taut / edge
  it('should report Taut when the sides are reversed and nothing when a let or a mutable array may change', () => {
    assert.deepEqual(ids(run(src('const NUM = 5;', "test('should a when b', () => { expect(5).toBe(NUM); });"))), [['Taut', 2]]);
    assert.deepEqual(run(src("test('should a when b', () => {", '  let x = 5;', '  bump(() => x++);', '  expect(x).toBe(6);', '});')), []);
    assert.deepEqual(run(src("test('should a when b', () => {", '  const calls = [];', '  run(c => calls.push(c));', '  expect(calls).toEqual([1]);', '});')), []);
    assert.deepEqual(run(src('def test_should_a_when_b():', '    x = 1', '    x += f()', '    assert x == 3'), { lang: 'py', file: 'test_a.py' }), []);
  });
  // Taut / edge
  it('should follow a property of a local constant and stop at any call when the value goes through a member', () => {
    const f = run(src("const S = 'ab';", "test('should a when b', () => {", '  expect(S.length).toBe(2);', '  expect(S?.length).toBe(2);', "  expect(S.toUpperCase()).toBe('AB');", '});'));
    assert.deepEqual(ids(f), [['Taut', 3], ['Taut', 4]]);
    assert.match(f[0].message, /test-local/);
    assert.deepEqual(run(src("test('should a when b', () => {", '  const o = {};', '  fill(o);', '  expect(o.a).toBe(2);', '});')), []);
  });

});

describe('an assert on literals only', () => {
  // Trivial / fail
  it('should report Trivial when both sides are literals or an ok takes a literal', () => {
    const f = run(src(
      "test('should hold when true is true', () => {",
      '  expect(true).toBe(true);',
      '  assert.ok(1);',
      '  expect([1, 2]).toEqual([1, 2]);',
      "  assert.equal('a' + 'b', 'ab');",
      '});',
    ));
    assert.deepEqual(ids(f), [['Trivial', 2], ['Trivial', 3], ['Trivial', 4], ['Trivial', 5]]);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    assert 1 == 1', '    assert True', '    assert not False'), { lang: 'py', file: 'test_a.py' })),
      [['Trivial', 2], ['Trivial', 3], ['Trivial', 4]]);
  });

  // Trivial / happy
  it('should report nothing when one side calls the code', () => {
    assert.deepEqual(run(src("test('should a when b', () => { expect(ready()).toBe(true); assert.ok(done()); });")), []);
  });

  // Trivial / edge
  it('should report nothing when a literal actual meets an expected value from the code', () => {
    assert.deepEqual(run(src("test('should a when b', () => { expect(5).toBe(add(2, 3)); assert.equal(1, count()); });")), []);
  });

  // Trivial / edge
  it('should report nothing when an assert call has no value to compare', () => {
    assert.deepEqual(run(src("test('should a when b', () => { assert(); expect().toBe(1); });")), []);
  });

  // Trivial / fail
  it('should report Trivial with the assert text when both sides are object literals', () => {
    const f = run(src("test('should a when b', () => { expect({ a: 1, b: 2 }).toEqual({ a: 1, b: 2 }); });"));
    assert.deepEqual(ids(f), [['Trivial', 1]]);
    assert.match(f[0].message, /literals only: expect\(\{ a: 1/);
  });
});

describe('an imported constant pinned to a literal', () => {
  // Pin / fail
  it('should report Pin when an imported constant or a namespace member is compared with a literal', () => {
    const f = run(src(
      "import { MAX_RETRIES } from './retry.js';",
      "import * as cfg from './cfg.js';",
      "test('should keep the count when read', () => {",
      '  expect(MAX_RETRIES).toBe(5);',
      "  assert.equal(cfg.NAME, 'x');",
      '});',
    ));
    assert.deepEqual(ids(f), [['Pin', 4], ['Pin', 5]]);
    assert.match(f[0].message, /MAX_RETRIES/);
    assert.deepEqual(ids(run(src('from app.retry import MAX_RETRIES', 'def test_should_a_when_b():', '    assert MAX_RETRIES == 5'), { lang: 'py', file: 'test_a.py' })), [['Pin', 3]]);
  });

  // Pin / happy
  it('should report nothing when the code result is compared with the imported constant', () => {
    assert.deepEqual(run(src("import { MAX } from './m.js';", "test('should a when b', () => { expect(retry()).toBe(MAX); });")), []);
  });

  // Pin / edge
  it('should report nothing when the import is only part of the actual value', () => {
    assert.deepEqual(run(src("import { MAX } from './m.js';", "test('should a when b', () => { expect(typeof MAX).toBe('number'); });")), []);
  });
});

describe('a literal that copies an imported constant', () => {
  const consts = { './retry.js': { MAX_RETRIES: 3, NAME: 'cart', ZERO: 0, ONE: 1, NEG: -1, ON: true, OFF: false, EMPTY: '', NONE: null } };

  // Copy / fail
  it('should report Copy and name the constant when the expected literal equals its value', () => {
    const f = run(src(
      "import { retry } from './retry.js';",
      "test('should retry three times when the call fails', () => {",
      '  const calls = retry(() => { throw new Error(); });',
      '  expect(calls).toBe(3);',
      "  assert.equal(label(), 'cart');",
      '});',
    ), { sourceConsts: consts });
    assert.deepEqual(ids(f), [['Copy', 4], ['Copy', 5]]);
    assert.match(f[0].message, /MAX_RETRIES/);
    assert.match(f[0].fix, /MAX_RETRIES.*\.\/retry\.js/);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    assert retry() == 3'), { lang: 'py', file: 'test_a.py', sourceConsts: new Map([['app.retry', new Map([['MAX', 3]])]]) })), [['Copy', 2]]);
  });

  // Copy / happy
  it('should report nothing when the test uses the constant by name', () => {
    assert.deepEqual(run(src("import { MAX_RETRIES } from './retry.js';", "test('should a when b', () => { expect(retry()).toBe(MAX_RETRIES); });"), { sourceConsts: consts }), []);
  });

  // Copy / edge
  it('should report nothing when the literal is 0, 1, -1, true, false, empty or null or has another type', () => {
    const f = run(src(
      "test('should a when b', () => {",
      "  expect(f()).toBe(0); expect(f()).toBe(1); expect(f()).toBe(-1); expect(f()).toBe(true); expect(f()).toBe(false); expect(f()).toBe(''); expect(f()).toBe(null);",
      "  expect(f()).toBe('3');",
      '});',
    ), { sourceConsts: consts });
    assert.deepEqual(f, []);
  });

  // Copy / edge
  it('should report Copy when a local constant holds the copied value', () => {
    const f = run(src("test('should a when b', () => {", '  const N = 3;', '  expect(retry()).toBe(N);', '});'), { sourceConsts: consts });
    assert.deepEqual(ids(f), [['Copy', 3]]);
    assert.match(f[0].message, /expects 3, the value of MAX_RETRIES/);
  });
});

describe('a test with no assert', () => {
  // NoAssert / fail
  it('should report NoAssert on the test line when a test only calls code', () => {
    const f = run(src('', "test('should do work when called', () => {", '  run();', '  expect(run());', '});'));
    assert.deepEqual(ids(f), [['NoAssert', 2]]);
    assert.match(f[0].fix, /assert/);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    run()'), { lang: 'py', file: 'test_a.py' })), [['NoAssert', 1]]);
  });

  // NoAssert / happy
  it('should report nothing when the test asserts with expect, assert, should or a mock assert', () => {
    assert.deepEqual(run(src("test('should a when b', async () => { await expect(load()).resolves.toBe(2); });")), []);
    assert.deepEqual(run(src('def test_should_a_when_b(m):', '    run(m)', '    m.assert_called_once_with(2)'), { lang: 'py', file: 'test_a.py' }), []);
  });

  // NoAssert / edge
  it('should report only Skip when a todo test has no body', () => {
    assert.deepEqual(ids(run(src("test.todo('should a when b');"))), [['Skip', 1]]);
  });
});

describe('one level of alias and helper', () => {
  // Alias / fail
  it('should follow a local alias and a helper that holds the assert when the value is still a test-local constant', () => {
    const f = run(src(
      'const NUM = 5;',
      'const ALIAS = NUM;',
      'function verify(v) {',
      '  expect(v).toBe(5);',
      '}',
      'const ok = () => { expect(true).toBe(true); };',
      "test('should a when b', () => { expect(ALIAS).toBe(5); });",
      "test('should c when d', () => { verify(NUM); });",
      "test('should e when f', () => { run(); ok(); });",
    ));
    assert.deepEqual(ids(f), [['Taut', 4], ['Trivial', 6], ['Taut', 7]]);
    assert.match(f[0].message, /verify/);
  });

  // Alias / happy
  it('should report nothing when the helper gets a value from the code and counts as the test assert', () => {
    assert.deepEqual(run(src('function verify(v) { expect(v).toBe(5); }', "test('should a when b', () => { verify(add(2, 3)); });")), []);
    assert.deepEqual(run(src('def check(v):', '    assert v == 5', '', 'def test_should_a_when_b():', '    check(add(2, 3))'), { lang: 'py', file: 'test_a.py' }), []);
  });

  // Alias / edge
  it('should stop after one level when an alias points at an alias or a helper calls a helper', () => {
    assert.deepEqual(run(src('const A = 5;', 'const B = A;', 'const C = B;', "test('should a when b', () => { expect(C).toBe(5); });")), []);
    assert.deepEqual(ids(run(src('function inner(v) { expect(v).toBe(f()); }', 'function outer(v) { inner(v); }', "test('should a when b', () => { outer(1); });"))), [['NoAssert', 3]]);
  });

  // Alias / edge
  it('should follow only the named params of a helper and read a missing argument as no value when a call leaves it out', () => {
    const f = run(src(
      'function check({ v }, w) { expect(v).toBe(5); expect(w).toBe(5); }',
      'const NUM = 5;',
      "test('should a when b', () => { check({ v: f() }, NUM); });",
      "test('should c when d', () => { check(); });",
    ));
    assert.deepEqual(ids(f), [['Taut', 1]]);
    assert.match(f[0].message, /should a when b/);
  });
});

describe('only added or edited tests', () => {
  const text = src(
    "test('should a when b', () => { run(); });", // 1
    "test('should c when d', () => {",            // 2
    '  run();',                                   // 3
    '});',                                        // 4
    "describe.skip('group', () => {",             // 5
    "  test('should e when f', () => { expect(f()).toBe(2); });", // 6
    '});',                                        // 7
  );

  // Scope / happy
  it('should check only the tests whose lines changed when a set of changed lines is given', () => {
    assert.deepEqual(ids(run(text, { changed: new Set([3]) })), [['NoAssert', 2]]);
  });

  // Scope / fail
  it('should check every test when changed is null', () => {
    assert.deepEqual(ids(run(text)), [['NoAssert', 1], ['NoAssert', 2], ['Skip', 5]]);
  });

  // Scope / edge
  it('should report nothing when no line changed and report a mark when only its describe line changed', () => {
    assert.deepEqual(run(text, { changed: new Set() }), []);
    assert.deepEqual(ids(run(text, { changed: new Set([5]) })), [['Skip', 5]]);
  });

  // Scope / edge
  it('should check a test when only its first or its last line changed', () => {
    assert.deepEqual(ids(run(text, { changed: new Set([2]) })), [['NoAssert', 2]]);
    assert.deepEqual(ids(run(text, { changed: new Set([4]) })), [['NoAssert', 2]]);
  });

  // Scope / fail
  it('should give no findings when there is no parsed file', () => {
    assert.deepEqual(checkStatic(), []);
    assert.deepEqual(checkStatic({ file: 'a.test.js', parsed: null }), []);
  });
});

describe('the allow tag on a check', () => {
  const text = src("import { VERSION } from './api.js';", '// allow: Pin A2', "test('should keep the version when read', () => {", "  expect(VERSION).toBe('2');", '});');

  // Allow / happy
  it('should drop the finding when a valid tag names the check', () => {
    assert.deepEqual(run(text, { allow: new Set(['A2']) }), []);
    assert.deepEqual(run(text, { allow: ['A2'] }), []);
  });

  // Allow / fail
  it('should keep the finding and add AllowId when the tag id is not valid', () => {
    assert.deepEqual(ids(run(text, { allow: new Set(['A9']) })), [['AllowId', 2], ['Pin', 4]]);
    assert.deepEqual(ids(run(text)), [['AllowId', 2], ['Pin', 4]]);
  });

  // Allow / edge
  it('should check the changed test and skip the bad tag when the tag line did not change', () => {
    assert.deepEqual(ids(run(text, { changed: new Set([4]) })), [['Pin', 4]]);
  });

  // Allow / edge
  it('should sort a bad tag before the finding when both sit on one line', () => {
    const f = run(src("import { MAX } from './m.js';", "test('should a when b', () => {", '  expect(MAX).toBe(5); // allow: Pin A9', '});'));
    assert.deepEqual(ids(f), [['AllowId', 3], ['Pin', 3]]);
  });
});
