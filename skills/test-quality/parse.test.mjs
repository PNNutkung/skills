// Unit tests for parse.mjs parseTests(source, 'js') (ADR 0028 Interface): the JS/TS test reader. Pure, no I/O.
//   node --test skills/test-quality/parse.test.mjs
// Fixture source is built from line arrays (src), so a fixture test line never starts a line of this file.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { literalValue, parseTests, tokenize } from './parse.mjs';

const src = (...lines) => lines.join('\n');
const parse = (text, lang = 'js') => parseTests(text, lang);
const one = (text, lang = 'js') => {
  const p = parse(text, lang);
  assert.equal(p.tests.length, 1, `one test expected, got ${p.tests.map(t => t.name)}`);
  return p.tests[0];
};

describe('finding test blocks in a JS file', () => {
  // Lang / happy
  it('should give each test its name, first line and last line when a file has test, it and specify calls', () => {
    const p = parse(src(
      "import { test, it } from 'node:test';",
      "test('should add when given two numbers', () => {",
      '  assert.equal(add(1, 2), 3);',
      '});',
      "it(\"should sub when given two numbers\", async () => { assert.equal(sub(3, 1), 2); });",
      'specify(`should mul when given two numbers`, function () {',
      '  assert.equal(mul(2, 2), 4);',
      '});',
    ), 'js');
    assert.equal(p.error, undefined);
    assert.deepEqual(p.tests.map(t => [t.name, t.line, t.end]), [
      ['should add when given two numbers', 2, 4],
      ['should sub when given two numbers', 5, 5],
      ['should mul when given two numbers', 6, 8],
    ]);
  });

  // Lang / happy
  it('should keep the describe names of a test when tests sit in nested describe blocks', () => {
    const p = parse(src(
      "describe('cart', () => {",
      "  describe('empty', () => {",
      "    it('should show zero when no items', () => { expect(total()).toBe(0); });",
      '  });',
      "  it('should sum when two items', () => { expect(total()).toBe(3); });",
      '});',
    ), 'js');
    assert.deepEqual(p.tests.map(t => [t.name, t.describe]), [
      ['should show zero when no items', ['cart', 'empty']],
      ['should sum when two items', ['cart']],
    ]);
  });

  // Lang / edge
  it('should read Playwright test.describe and skip a test.step call when a spec uses both', () => {
    const p = parse(src(
      "test.describe('login', () => {",
      "  test('should log in when the password is right', async ({ page }) => {",
      "    await test.step('fill', async () => { await page.fill('#p', 'x'); });",
      "    await expect(page).toHaveURL('/home');",
      '  });',
      '});',
    ), 'ts');
    assert.deepEqual(p.tests.map(t => [t.name, t.describe]), [['should log in when the password is right', ['login']]]);
  });

  // Lang / edge
  it('should give no test when the test word is a method, a string or a comment', () => {
    const p = parse(src(
      "obj.test('should not count when a method', () => {});",
      "const s = \"test('should not count when in a string', () => {})\";",
      "// test('should not count when in a comment', () => {});",
      "/* it('should not count when in a block comment', () => {}) */",
      "/re/.test('x');",
    ), 'js');
    assert.deepEqual(p.tests, []);
    assert.equal(p.error, undefined);
  });

  // Lang / fail
  it('should give an error and no tests when the language is not JS or Python', () => {
    const p = parseTests('func TestX(t *testing.T) {}', 'go');
    assert.deepEqual(p.tests, []);
    assert.match(p.error.message, /language/);
  });

  // Lang / happy
  it('should read the same tests when the language is ts, tsx, jsx, mjs or cjs', () => {
    const text = src("it('should run when typed', () => { expect(run()).toBe(2); });");
    for (const lang of ['ts', 'tsx', 'jsx', 'mjs', 'cjs']) assert.equal(one(text, lang).name, 'should run when typed', lang);
  });
});

describe('reading asserts', () => {
  // NoAssert / happy
  it('should list expect, assert and node:assert calls with their actual and expected text when a test asserts', () => {
    const t = one(src(
      "import { equal } from 'node:assert/strict';",
      "test('should hold when asserted many ways', async () => {",
      '  expect(add(1, 2)).toBe(3);',
      '  expect(list()).not.toContain(4);',
      '  assert.equal(add(2, 2), 4, "msg");',
      '  assert(ok());',
      '  assert.strict.deepEqual(a(), [1]);',
      '  t.assert.ok(b());',
      '  equal(c(), 5);',
      '  await expect(page.locator("h1")).toHaveText("Hi");',
      '});',
    ));
    assert.deepEqual(t.asserts.map(a => [a.line, a.actual, a.expected]), [
      [3, 'add(1, 2)', '3'],
      [4, 'list()', '4'],
      [5, 'add(2, 2)', '4'],
      [6, 'ok()', null],
      [7, 'a()', '[1]'],
      [8, 'b()', null],
      [9, 'c()', '5'],
      [10, 'page.locator("h1")', '"Hi"'],
    ]);
    assert.deepEqual(t.asserts.map(a => a.negated), [false, true, false, false, false, false, false, false]);
  });

  // NoAssert / happy
  it('should read chai expect and should chains when a test uses chai', () => {
    const t = one(src(
      "it('should match when chai is used', () => {",
      '  expect(f()).to.equal(2);',
      '  expect(g()).to.be.true;',
      '  h().should.equal(3);',
      "  cy.get('.x').should('have.text', 'y');",
      '});',
    ));
    assert.deepEqual(t.asserts.map(a => [a.line, a.matcher]), [[2, 'equal'], [3, 'true'], [4, 'equal'], [5, 'should']]);
    assert.equal(t.asserts[0].expected, '2');
    assert.equal(t.asserts[2].actual, 'h()');
  });

  // Trivial / edge
  it('should take a string or number literal as the actual side when a chai should chain starts on one', () => {
    const t = one(src("it('should a when b', () => {", "  'a'.should.equal('a');", '  1.5.should.equal(1.5);', '});'));
    assert.deepEqual(t.asserts.map(a => [a.actual, a.expected]), [["'a'", "'a'"], ['1.5', '1.5']]);
  });

  // NoAssert / fail
  it('should list no assert when a test only calls code or has a bare expect with no matcher', () => {
    const t = one(src(
      "test('should do nothing when only called', () => {",
      '  run();',
      '  expect(run());',
      '  const expected = 3;',
      '});',
    ));
    assert.deepEqual(t.asserts, []);
  });

  // NoAssert / edge
  it('should not count an assert word inside a string, a comment or a template text when a test has none', () => {
    const t = one(src(
      "test('should skip text when it only looks like an assert', () => {",
      "  log('assert.equal(a, b)');",
      '  // expect(x).toBe(1)',
      '  log(`expect(y).toBe(${z})`);',
      '});',
    ));
    assert.deepEqual(t.asserts, []);
  });
});

describe('reading UI actions and fixtures', () => {
  // UiState / happy
  it('should list Playwright actions and the page fixture when a test drives a page', () => {
    const t = one(src(
      "test('should save when the form is sent', async ({ page, context }) => {",
      "  await page.goto('/form');",
      "  await page.getByLabel('Name').fill('Ann');",
      "  await page.locator('#ok').click();",
      "  await page.press('#n', 'Enter');",
      "  await page.getByRole('checkbox').check();",
      "  await page.selectOption('#c', 'b');",
      "  await expect(page.getByText('Saved')).toBeVisible();",
      '});',
    ), 'ts');
    assert.deepEqual(t.actions.map(a => [a.line, a.name]), [[2, 'goto'], [3, 'fill'], [4, 'click'], [5, 'press'], [6, 'check'], [7, 'selectOption']]);
    assert.deepEqual(t.fixtures.sort(), ['context', 'page']);
    assert.equal(t.httpOnly, false);
  });

  // UiState / happy
  it('should list Cypress actions and the cy fixture when a test uses cy', () => {
    const t = one(src(
      "it('should add a row when the button is clicked', () => {",
      "  cy.visit('/');",
      "  cy.get('input').type('milk');",
      "  cy.get('button').click();",
      "  cy.get('li').should('have.length', 1);",
      '});',
    ));
    assert.deepEqual(t.actions.map(a => a.name), ['visit', 'type', 'click']);
    assert.deepEqual(t.fixtures, ['cy']);
  });

  // Smoke / happy
  it('should mark a test as HTTP only when it uses request or fetch and no page', () => {
    const a = one(src("test('should serve html when asked', async ({ request }) => { const r = await request.get('/'); expect(r.status()).toBe(200); });"));
    assert.equal(a.httpOnly, true);
    assert.deepEqual(a.fixtures, ['request']);
    const b = one(src("test('should serve html when fetched', async () => { const r = await fetch(url); assert.equal(r.status, 200); });"));
    assert.equal(b.httpOnly, true);
  });

  // Smoke / edge
  it('should not mark a test as HTTP only when it uses request and a page', () => {
    const t = one(src("test('should load when both are used', async ({ page, request }) => { await request.get('/'); await page.goto('/'); });"));
    assert.equal(t.httpOnly, false);
  });
});

describe('reading skip, only and todo marks', () => {
  // Skip / happy
  it('should list each mark with its line when tests use skip, only, todo, fixme and x or f prefixes', () => {
    const p = parse(src(
      "test.skip('should a when b', () => { expect(f()).toBe(1); });",
      "it.only('should c when d', () => { expect(f()).toBe(1); });",
      "test.todo('should e when f');",
      "test.fixme('should g when h', async () => {});",
      "xit('should i when j', () => {});",
      "fit('should k when l', () => {});",
      "test('should m when n', () => { expect(f()).toBe(1); });",
    ));
    assert.deepEqual(p.tests.map(t => t.skips.map(s => [s.kind, s.line])), [
      [['skip', 1]], [['only', 2]], [['todo', 3]], [['fixme', 4]], [['skip', 5]], [['only', 6]], [],
    ]);
  });

  // Skip / happy
  it('should give the tests of a skipped describe the describe mark when the describe is skipped', () => {
    const p = parse(src(
      "describe.skip('group', () => {",
      "  it('should a when b', () => { expect(f()).toBe(1); });",
      '});',
    ));
    assert.deepEqual(p.tests[0].skips, [{ kind: 'skip', line: 1 }]);
  });

  // Skip / edge
  it('should read a node:test skip option and an in-body skip call when a test skips itself', () => {
    const p = parse(src(
      "test('should a when b', { skip: true }, () => { expect(f()).toBe(1); });",
      "test('should c when d', { skip: false }, () => { expect(f()).toBe(1); });",
      "test('should e when f', async ({ browserName }) => {",
      "  test.skip(browserName === 'webkit', 'flaky');",
      '  expect(f()).toBe(1);',
      '});',
      "test('should g when h', (t) => { t.todo('later'); expect(f()).toBe(1); });",
    ));
    assert.deepEqual(p.tests.map(t => t.skips), [[{ kind: 'skip', line: 1 }], [], [{ kind: 'skip', line: 4 }], [{ kind: 'todo', line: 7 }]]);
  });
});

describe('reading catch blocks', () => {
  // Swallow / happy
  it('should count asserts in the try and the catch when a test catches an error', () => {
    const t = one(src(
      "test('should fail when parsing bad text', () => {",
      '  try {',
      "    parse('{');",
      '  } catch (e) {',
      '    expect(e.message).toMatch(/bad/);',
      '  }',
      '});',
    ));
    assert.deepEqual(t.catches, [{ line: 2, end: 6, tryAsserts: 0, catchAsserts: 1, rethrows: false, tryFails: false }]);
  });

  // Swallow / edge
  it('should see a rethrow and a fail call when a catch rethrows and the try fails on purpose', () => {
    const t = one(src(
      "test('should keep failures when caught', () => {",
      '  try { run(); assert.fail("no throw"); } catch (e) { assert.match(e.message, /x/); throw e; }',
      '  expect.assertions(1);',
      '});',
    ));
    assert.deepEqual(t.catches.map(c => [c.tryAsserts, c.catchAsserts, c.rethrows, c.tryFails]), [[1, 1, true, true]]);
    assert.equal(t.guarded, true);
  });
});

describe('reading mocks', () => {
  // SelfMock / happy
  it('should list file-level and in-test module mocks with their target when a file mocks modules', () => {
    const p = parse(src(
      "import { total } from './cart.js';",
      "jest.mock('./cart.js');",
      "vi.mock('../db');",
      "test('should a when b', (t) => {",
      "  t.mock.module('./tax.mjs', {});",
      "  mock.module('node:fs', {});",
      '  expect(total()).toBe(1);',
      '});',
    ));
    assert.deepEqual(p.mocks.map(m => [m.line, m.target]), [[2, './cart.js'], [3, '../db']]);
    assert.deepEqual(p.tests[0].mocks.map(m => [m.line, m.target]), [[5, './tax.mjs'], [6, 'node:fs']]);
  });

  // SelfMock / edge
  it('should name the import spec as target when a test spies on an imported namespace', () => {
    const p = parse(src(
      "import * as cart from './cart.js';",
      "import tax from './tax.js';",
      "test('should a when b', () => {",
      "  jest.spyOn(cart, 'total');",
      "  vi.spyOn(tax, 'rate');",
      "  jest.spyOn(console, 'log');",
      '  expect(cart.sum()).toBe(1);',
      '});',
    ));
    assert.deepEqual(p.tests[0].mocks.map(m => [m.line, m.target]), [[4, './cart.js'], [5, './tax.js'], [6, null]]);
  });
});

describe('reading imports, constants and helpers', () => {
  // Pin / happy
  it('should list import specs and local names when a file uses import, require and default imports', () => {
    const p = parse(src(
      "import def, { a, b as c } from './m.js';",
      "import * as ns from '../n.mjs';",
      "import './side.js';",
      "const { d } = require('./r.cjs');",
      "const e = require('e');",
      "export { x } from './skip.js';",
    ));
    assert.deepEqual(p.imports.map(i => [i.spec, i.line, i.names.map(n => `${n.local}<${n.imported}`)]), [
      ['./m.js', 1, ['def<default', 'a<a', 'c<b']],
      ['../n.mjs', 2, ['ns<*']],
      ['./side.js', 3, []],
      ['./r.cjs', 4, ['d<d']],
      ['e', 5, ['e<default']],
    ]);
  });

  // Copy / happy
  it('should list top-level literal constants with their value when a file declares them', () => {
    const p = parse(src(
      'export const MAX = 5;',
      "const NAME = 'cart', NEG = -2, ON = true, NONE = null;",
      'const TPL = `plain`;',
      'const OBJ = { a: 1 };',
      'const CALL = make();',
      'let MUT = 4;',
      'function f() { const INNER = 9; }',
    ));
    assert.deepEqual(p.consts.map(c => [c.name, c.value, c.line]), [
      ['MAX', 5, 1], ['NAME', 'cart', 2], ['NEG', -2, 2], ['ON', true, 2], ['NONE', null, 2], ['TPL', 'plain', 3],
    ]);
  });

  // Alias / happy
  it('should list local helper functions with their asserts and actions when a file defines helpers', () => {
    const p = parse(src(
      'function check(x) {',
      '  expect(x).toBe(2);',
      '}',
      'const go = async (page) => { await page.click("#a"); };',
      "test('should a when b', async () => { check(f()); });",
    ));
    assert.deepEqual(p.helpers.map(h => [h.name, h.line, h.end, h.asserts.length, h.actions.length]), [['check', 1, 3, 1, 0], ['go', 4, 4, 0, 1]]);
    assert.deepEqual(p.tests[0].callSites.map(c => c.name), ['check', 'f']);
  });

  // Alias / edge
  it('should read no helper and no error when a function header has no parameter list', () => {
    const p = parse(src('const broken = function named { expect(1).toBe(1) };', "test('should a when b', () => { broken(); });"));
    assert.deepEqual([p.helpers, p.error], [[], undefined]);
  });

  // Trivial / edge
  it('should give a value for a signed number and none for a signed string or name when literalValue reads them', () => {
    const T = tokenize("-'a' -x +5 -2", 'js').tokens;
    assert.deepEqual([literalValue(T, 0, 1), literalValue(T, 2, 3), literalValue(T, 4, 5), literalValue(T, 6, 7)], [null, null, { value: 5 }, { value: -2 }]);
  });
});

describe('reading tricky JS text', () => {
  // Fuzz / edge
  it('should keep reading after regex literals, template nesting and JSX text when a file has them', () => {
    const p = parse(src(
      'const re = /[/"]\'/g;',
      'const t = `a ${`b ${"}"}`} c`;',
      "const el = <p className=\"x\">Don't {go(\"}\")}</p>;",
      'const d = a / b / c;',
      "test('should a when b', () => { expect(f()).toBe(1); });",
    ), 'jsx');
    assert.equal(p.error, undefined);
    assert.deepEqual(p.tests.map(t => [t.name, t.line]), [['should a when b', 5]]);
  });

  // Fuzz / fail
  it('should give a line error and the tests read so far when a string or a bracket does not close', () => {
    const p = parse(src(
      "test('should a when b', () => { expect(f()).toBe(1); });",
      "test('should c when d', () => {",
      "  const s = 'open",
      '  expect(g()).toBe(2);',
    ));
    assert.equal(p.error.line, 3);
    assert.match(p.error.message, /string/);
    assert.equal(p.tests[0].name, 'should a when b');
  });

  // Fuzz / edge
  it('should give an error when a bracket closes that never opened', () => {
    const p = parseTests('test("should a when b", () => {}));\n', 'js');
    assert.equal(p.error.line, 1);
    assert.match(p.error.message, /\)/);
  });

  // Ignore / happy
  it('should give comments with their lines when tokenize reads a file', () => {
    const { comments } = tokenize(src('const a = "// no"; // yes', '/* block', ' two */ x();'), 'js');
    assert.deepEqual(comments.map(c => [c.line, c.text]), [[1, ' yes'], [2, ' block\n two ']]);
  });

  // Ignore / edge
  it('should give no tokens and no comments when tokenize gets no text', () => {
    assert.deepEqual(tokenize(undefined, 'js'), { tokens: [], comments: [], match: [] });
  });
});
