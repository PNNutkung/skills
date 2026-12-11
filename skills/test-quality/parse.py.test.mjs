// Unit tests for parse.mjs parseTests(source, 'py') (ADR 0028 Interface): the pytest reader. Pure, no I/O.
//   node --test skills/test-quality/parse.py.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseTests, tokenize } from './parse.mjs';

const src = (...lines) => lines.join('\n');

describe('finding pytest tests', () => {
  // Lang / happy
  it('should give each test function and test method its name, line and end when a module has them', () => {
    const p = parseTests(src(
      'import pytest',
      '',
      'def test_should_add_when_two():',
      '    assert add(1, 2) == 3',
      '',
      '',
      'class TestCart:',
      '    def helper(self):',
      '        return 1',
      '',
      '    async def test_should_sum_when_items(self, tmp_path):',
      '        total = cart_total()',
      '        assert total == 2',
      '',
      'def other():',
      '    pass',
    ), 'py');
    assert.equal(p.error, undefined);
    assert.deepEqual(p.tests.map(t => [t.name, t.line, t.end, t.describe]), [
      ['test_should_add_when_two', 3, 4, []],
      ['test_should_sum_when_items', 11, 13, ['TestCart']],
    ]);
    assert.deepEqual(p.tests[1].fixtures, ['tmp_path']);
  });

  // Lang / edge
  it('should keep reading when strings hold quotes, hashes and triple quotes over lines', () => {
    const p = parseTests(src(
      's = """line one',
      "def test_fake(): it's text",
      '"""',
      "r = r'\\d+#x'",
      'f = f"{a[\'k\']:>{w}} {{x}}"',
      'def test_should_run_when_strings():  # a comment with def test_no():',
      '    assert run() == "#"',
    ), 'py');
    assert.equal(p.error, undefined);
    assert.deepEqual(p.tests.map(t => [t.name, t.line]), [['test_should_run_when_strings', 6]]);
  });

  // Fuzz / fail
  it('should give a line error and the tests read so far when a triple quote never closes', () => {
    const p = parseTests(src('def test_should_a_when_b():', '    assert f() == 1', 'x = """open', 'def test_c(): pass'), 'py');
    assert.equal(p.error.line, 3);
    assert.equal(p.tests[0].name, 'test_should_a_when_b');
  });
});

describe('reading Python asserts', () => {
  // NoAssert / happy
  it('should split an assert into actual and expected when it compares and read unittest and pytest asserts', () => {
    const p = parseTests(src(
      'def test_should_hold_when_asserted():',
      '    assert add(1, 2) == 3, "msg"',
      '    assert not empty()',
      '    assert x() in [1, 2]',
      '    self.assertEqual(f(), 4)',
      '    with pytest.raises(ValueError):',
      '        parse("{")',
      '    m.assert_called_once_with(1)',
      '    expect(page.locator("h1")).to_have_text("Hi")',
    ), 'py');
    assert.deepEqual(p.tests[0].asserts.map(a => [a.line, a.actual, a.expected]), [
      [2, 'add(1, 2)', '3'],
      [3, 'not empty()', null],
      [4, 'x()', '[1, 2]'],
      [5, 'f()', '4'],
      [6, 'ValueError', null],
      [8, 'm', '1'],
      [9, 'page.locator("h1")', '"Hi"'],
    ]);
  });

  // NoAssert / fail
  it('should list no assert when a test only calls code', () => {
    const p = parseTests(src('def test_should_run_when_called():', '    run()', '    x = "assert 1 == 1"  # assert 2 == 2'), 'py');
    assert.deepEqual(p.tests[0].asserts, []);
  });
});

describe('reading Python marks, catches and mocks', () => {
  // Skip / happy
  it('should list skip and xfail marks from decorators, the class and the body when a test is skipped', () => {
    const p = parseTests(src(
      '@pytest.mark.skip(reason="later")',
      'def test_should_a_when_b():',
      '    assert f() == 1',
      '',
      '@pytest.mark.xfail',
      'def test_should_c_when_d():',
      '    assert f() == 1',
      '',
      'def test_should_e_when_f():',
      '    pytest.skip("no db")',
      '',
      '@unittest.skip("x")',
      'class TestG:',
      '    def test_should_g_when_h(self):',
      '        self.assertTrue(f())',
    ), 'py');
    assert.deepEqual(p.tests.map(t => t.skips), [
      [{ kind: 'skip', line: 1 }], [{ kind: 'xfail', line: 5 }], [{ kind: 'skip', line: 10 }], [{ kind: 'skip', line: 12 }],
    ]);
    assert.equal(p.tests[0].start, 1);
  });

  // Skip / edge
  it('should give every test the module mark when pytestmark skips the module', () => {
    const p = parseTests(src('pytestmark = pytest.mark.skip', 'def test_should_a_when_b():', '    assert f() == 1'), 'py');
    assert.deepEqual(p.tests[0].skips, [{ kind: 'skip', line: 1 }]);
  });

  // Swallow / happy
  it('should count asserts in try and except blocks when a test catches', () => {
    const p = parseTests(src(
      'def test_should_fail_when_bad():',
      '    try:',
      '        parse("{")',
      '    except ValueError as e:',
      '        assert "bad" in str(e)',
      '    x = 1',
    ), 'py');
    assert.deepEqual(p.tests[0].catches, [{ line: 2, end: 5, tryAsserts: 0, catchAsserts: 1, rethrows: false, tryFails: false }]);
  });

  // SelfMock / happy
  it('should list patch, mocker and monkeypatch targets when a test mocks modules', () => {
    const p = parseTests(src(
      'from app import cart',
      "@patch('app.cart.total')",
      'def test_should_a_when_b(mocker, monkeypatch):',
      "    mocker.patch('app.tax.rate')",
      "    monkeypatch.setattr('app.db.save', lambda: 1)",
      "    monkeypatch.setattr(cart, 'total', lambda: 1)",
      "    with mock.patch.object(cart, 'sum'):",
      '        assert cart.total() == 1',
    ), 'py');
    assert.deepEqual(p.tests[0].mocks.map(m => [m.line, m.target]), [[2, 'app.cart.total'], [4, 'app.tax.rate'], [5, 'app.db.save'], [6, 'app.cart'], [7, 'app.cart']]);
  });
});

describe('reading Python imports, constants, helpers and UI use', () => {
  // Pin / happy
  it('should list import, from-import and relative imports with local names when a module imports', () => {
    const p = parseTests(src(
      'import os, app.config as cfg',
      'from app.cart import (',
      '    total,',
      '    tax as t,',
      ')',
      'from . import util',
    ), 'py');
    assert.deepEqual(p.imports.map(i => [i.spec, i.line, i.names.map(n => `${n.local}<${n.imported}`)]), [
      ['os', 1, ['os<*']], ['app.config', 1, ['cfg<*']], ['app.cart', 2, ['total<total', 't<tax']], ['.', 6, ['util<util']],
    ]);
  });

  // Copy / happy
  it('should list module-level literal constants when a module assigns them once', () => {
    const p = parseTests(src('MAX = 5', 'NAME = "cart"', 'NEG = -3', 'ON = True', 'NONE = None', 'L = [1]', 'TWICE = 1', 'TWICE = 2', 'def f():', '    IN = 4'), 'py');
    assert.deepEqual(p.consts.map(c => [c.name, c.value, c.line]), [['MAX', 5, 1], ['NAME', 'cart', 2], ['NEG', -3, 3], ['ON', true, 4], ['NONE', null, 5]]);
  });

  // UiState / happy
  it('should list Playwright actions and fixtures and helper functions when a Python test drives a page', () => {
    const p = parseTests(src(
      'def check(page):',
      '    expect(page.get_by_text("Saved")).to_be_visible()',
      '',
      'def test_should_save_when_sent(page):',
      '    page.goto("/form")',
      '    page.get_by_label("Name").fill("Ann")',
      '    page.select_option("#c", "b")',
      '    check(page)',
    ), 'py');
    const t = p.tests[0];
    assert.deepEqual(t.actions.map(a => a.name), ['goto', 'fill', 'select_option']);
    assert.deepEqual(t.fixtures, ['page']);
    assert.equal(t.httpOnly, false);
    assert.deepEqual(p.helpers.map(h => [h.name, h.asserts.length]), [['check', 1]]);
    assert.ok(t.callSites.some(c => c.name === 'check'));
  });

  // Alias / edge
  it('should read no helper and no test when a def line has no name and parameter list', () => {
    const p = parseTests(src('def broken:', '    assert 1 == 1', 'def test_should_a_when_b():', '    assert f() == 1'), 'py');
    assert.deepEqual([p.helpers, p.tests.map(t => t.name)], [[], ['test_should_a_when_b']]);
  });

  // Smoke / happy
  it('should mark a test HTTP only when it calls requests or httpx and has no page', () => {
    const p = parseTests(src('def test_should_serve_when_asked():', '    r = requests.get(URL)', '    assert r.status_code == 200'), 'py');
    assert.equal(p.tests[0].httpOnly, true);
  });

  // Ignore / happy
  it('should give comments with their lines when tokenize reads Python', () => {
    const { comments } = tokenize(src('x = "# no"  # pragma: no cover', 'y = 1'), 'py');
    assert.deepEqual(comments.map(c => [c.line, c.text]), [[1, ' pragma: no cover']]);
  });
});
