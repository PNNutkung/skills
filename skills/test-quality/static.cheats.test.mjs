// Unit tests for static.mjs checkStatic (ADR 0028 A1): the cheat checks Skip, Swallow and SelfMock. Pure, no I/O.
//   node --test skills/test-quality/static.cheats.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkStatic } from './static.mjs';
import { parseTests } from './parse.mjs';

const src = (...lines) => lines.join('\n');
const run = (text, { lang = 'js', file = 'a.test.js', changed = null, allow } = {}) => checkStatic({ file, parsed: parseTests(text, lang), changed, sourceConsts: {}, allow });
const ids = findings => findings.map(f => [f.check, f.line]);
const PY = { lang: 'py', file: 'tests/test_a.py' };

describe('a skipped, focused or todo test', () => {
  // Skip / fail
  it('should report Skip on the mark line when a JS test has any mark', () => {
    const f = run(src(
      "test.skip('should a when b', () => { expect(f()).toBe(2); });",
      "it.only('should c when d', () => { expect(f()).toBe(2); });",
      "test.fixme('should e when f', () => { expect(f()).toBe(2); });",
      "xit('should g when h', () => { expect(f()).toBe(2); });",
      "test('should i when j', { todo: 'later' }, () => { expect(f()).toBe(2); });",
      "test('should k when l', ({ browserName }) => {",
      "  test.skip(browserName === 'webkit');",
      '  expect(f()).toBe(2);',
      '});',
    ));
    assert.deepEqual(ids(f), [['Skip', 1], ['Skip', 2], ['Skip', 3], ['Skip', 4], ['Skip', 5], ['Skip', 7]]);
    assert.match(f[1].message, /only/);
    assert.match(f[0].fix, /remove/);
  });

  // Skip / fail
  it('should report Skip when a pytest test has a skip or xfail mark, a pytest.skip call or a module mark', () => {
    const f = run(src(
      '@pytest.mark.xfail(reason="bug")',
      'def test_should_a_when_b():',
      '    assert f() == 2',
      '',
      'def test_should_c_when_d():',
      '    pytest.skip("no db")',
      '    assert f() == 2',
    ), PY);
    assert.deepEqual(ids(f), [['Skip', 1], ['Skip', 6]]);
    assert.deepEqual(ids(run(src('pytestmark = pytest.mark.skip', 'def test_should_a_when_b():', '    assert f() == 2'), PY)), [['Skip', 1]]);
  });

  // Skip / happy
  it('should report nothing when a test has no mark or its option turns the mark off', () => {
    assert.deepEqual(run(src("test('should a when b', { skip: false }, () => { expect(f()).toBe(2); });", "test('should c when d', { timeout: 5 }, () => { expect(f()).toBe(2); });")), []);
  });

  // Skip / edge
  it('should report a describe mark once per mark line when many tests share it', () => {
    const f = run(src("describe.skip('group', () => {", "  test('should a when b', () => { expect(f()).toBe(2); });", "  test('should c when d', () => { expect(f()).toBe(2); });", '});'));
    assert.deepEqual(ids(f), [['Skip', 1]]);
  });
});

describe('an assert that a catch swallows', () => {
  // Swallow / fail
  it('should report Swallow when the only assert sits in a catch the try never forces', () => {
    const f = run(src(
      "test('should throw when bad', () => {",
      '  try {',
      '    parse(null);',
      '  } catch (e) {',
      '    expect(e.message).toMatch(/bad/);',
      '  }',
      '});',
    ));
    assert.deepEqual(ids(f), [['Swallow', 2]]);
    assert.match(f[0].message, /only inside a catch/);
    assert.match(f[0].fix, /throws|toThrow|raises/);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    try:', '        parse(None)', '    except ValueError as e:', '        assert "bad" in str(e)'), PY)), [['Swallow', 2]]);
  });

  // Swallow / fail
  it('should report Swallow when a try holds the assert and the catch does not rethrow', () => {
    const f = run(src("test('should a when b', () => {", '  try { expect(f()).toBe(2); } catch (e) { console.log(e); }', '});'));
    assert.deepEqual(ids(f), [['Swallow', 2]]);
    assert.match(f[0].message, /does not rethrow/);
    assert.deepEqual(ids(run(src('def test_should_a_when_b():', '    try:', '        assert f() == 2', '    except Exception:', '        pass'), PY)), [['Swallow', 2]]);
  });

  // Swallow / happy
  it('should report nothing when the test uses throws, fails in the try or rethrows', () => {
    assert.deepEqual(run(src(
      "test('should a when b', () => {",
      '  assert.throws(() => parse(null), /bad/);',
      '  try { parse(null); assert.fail("no throw"); } catch (e) { assert.match(e.message, /bad/); throw e; }',
      '  try { expect(f()).toBe(2); } catch (e) { throw new Error(e); }',
      '});',
    )), []);
    assert.deepEqual(run(src('def test_should_a_when_b():', '    with pytest.raises(ValueError):', '        parse(None)'), PY), []);
  });

  // Swallow / edge
  it('should report nothing when expect.assertions guards the catch or the try has only a finally', () => {
    assert.deepEqual(run(src("test('should a when b', () => {", '  expect.assertions(1);', '  try { parse(null); } catch (e) { expect(e.message).toMatch(/bad/); }', '});')), []);
    assert.deepEqual(run(src("test('should a when b', () => {", '  try { expect(f()).toBe(2); } finally { done(); }', '});')), []);
  });
});

describe('a mock of the module under test', () => {
  // SelfMock / fail
  it('should report SelfMock when the test mocks or spies on the module its name points at', () => {
    const f = run(src(
      "import * as cart from '../src/cart.js';",
      "import { save } from '../src/db.js';",
      "jest.mock('../src/cart');",
      "test('should a when b', () => {",
      "  vi.spyOn(cart, 'total');",
      '  expect(cart.sum()).toBe(2);',
      '});',
    ), { file: 'tests/cart.test.js' });
    assert.deepEqual(ids(f), [['SelfMock', 3], ['SelfMock', 5]]);
    assert.match(f[0].message, /cart/);
    assert.match(f[0].fix, /dependenc/);
    const py = run(src('from app import cart', "@patch('app.cart.total')", 'def test_should_a_when_b(monkeypatch):', "    monkeypatch.setattr(cart, 'tax', lambda: 1)", '    assert cart.total() == 2'),
      { lang: 'py', file: 'tests/test_cart.py' });
    assert.deepEqual(ids(py), [['SelfMock', 2], ['SelfMock', 4]]);
    const rel = run(src('from . import cart', 'def test_should_a_when_b(monkeypatch):', "    monkeypatch.setattr(cart, 'tax', lambda: 1)", '    assert cart.total() == 2'),
      { lang: 'py', file: 'tests/test_cart.py' });
    assert.deepEqual(ids(rel), [['SelfMock', 3]]);
  });

  // SelfMock / happy
  it('should report nothing when the test mocks a dependency of the module under test', () => {
    assert.deepEqual(run(src(
      "import { total } from './cart.js';",
      "jest.mock('./db.js');",
      "test('should a when b', () => { jest.spyOn(console, 'log'); mock.module('node:fs', {}); expect(total()).toBe(2); });",
    ), { file: 'cart.test.js' }), []);
    assert.deepEqual(run(src('from app.cart import total', "@patch('app.db.save')", 'def test_should_a_when_b():', '    assert total() == 2'), { lang: 'py', file: 'tests/test_cart.py' }), []);
    assert.deepEqual(run(src('from app import cart, db', "@patch('app.db.save')", 'def test_should_a_when_b():', '    assert cart.total() == 2'), { lang: 'py', file: 'tests/test_cart.py' }), []);
  });

  // SelfMock / edge
  it('should treat every relative import as the subject when no import matches the test file name', () => {
    const f = run(src("import { a } from './x/index.js';", "import { b } from './fixtures/data.js';", "vi.mock('./x');", "vi.mock('./fixtures/data.js');", "test('should a when b', () => { expect(a(b)).toBe(2); });"),
      { file: 'thing.spec.ts' });
    assert.deepEqual(ids(f), [['SelfMock', 3]]);
    assert.deepEqual(run(src('from .helpers import make', "@patch('requests.get')", 'def test_should_a_when_b():', '    assert make() == 2'), { lang: 'py', file: 'tests/test_thing.py' }), []);
  });
});
