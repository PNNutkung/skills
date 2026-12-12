// Unit tests for static.mjs checkStatic (ADR 0028 A6, A26): the UI checks Order, UiState and Smoke. Pure, no I/O.
//   node --test skills/test-quality/static.ui.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkStatic } from './static.mjs';
import { parseTests } from './parse.mjs';

const src = (...lines) => lines.join('\n');
const run = (text, { lang = 'ts', file = 'e2e/home.spec.ts', changed = null, allow } = {}) => checkStatic({ file, parsed: parseTests(text, lang), changed, sourceConsts: {}, allow });
const ids = findings => findings.map(f => [f.check, f.line]);
const PY = { lang: 'py', file: 'tests/test_home.py' };
const ui = (...body) => src("test('should show the page when it loads', async ({ page }) => {", "  await page.goto('/');", ...body, '});');

describe('an assert on the order of sections', () => {
  // Order / fail
  it('should report Order when a list of many element texts is compared with toEqual, directly or through a const', () => {
    const f = run(ui(
      "  expect(await page.locator('h2').allTextContents()).toEqual(['Intro', 'Pricing']);",
      "  const titles = await page.locator('section h2').allInnerTexts();",
      "  expect(titles).toStrictEqual(['Intro', 'Pricing', 'FAQ']);",
      "  const names = await page.$$eval('h3', els => els.map(e => e.textContent));",
      "  assert.deepEqual(names, ['A', 'B']);",
    ));
    assert.deepEqual(ids(f), [['Order', 3], ['Order', 5], ['Order', 7]]);
    assert.match(f[0].fix, /role|name/);
  });

  // Order / fail
  // allow: Order Order
  it('should report Order when a test uses toHaveText of a list, a section by position, an nth-child selector or a whole-page snapshot', () => {
    const f = run(ui(
      "  await expect(page.locator('h2')).toHaveText(['Intro', 'Pricing']);",
      "  await expect(page.locator('section').nth(1)).toBeVisible();",
      "  await expect(page.getByRole('heading').first()).toHaveText('Intro');",
      "  await expect(page.locator('main > section:nth-child(2)')).toBeVisible();",
      '  await expect(page).toHaveScreenshot();',
      "  expect(await page.content()).toMatchSnapshot();",
      "  await expect(page.locator('body')).toMatchAriaSnapshot('x');",
    ));
    assert.deepEqual(ids(f), [['Order', 3], ['Order', 4], ['Order', 5], ['Order', 6], ['Order', 7], ['Order', 8], ['Order', 9]]);
  });

  // Order / fail
  it('should report Order in Cypress and Playwright for Python when they pick or list sections', () => {
    assert.deepEqual(ids(run(src("it('should a when b', () => {", "  cy.visit('/');", "  cy.get('h2').eq(1).should('have.text', 'Pricing');", '});'), { lang: 'js', file: 'cypress/e2e/a.cy.js' })), [['Order', 3]]);
    const py = run(src(
      'def test_should_a_when_b(page):',
      '    page.goto("/")',
      '    titles = page.locator("h2").all_text_contents()',
      '    assert titles == ["Intro", "Pricing"]',
      '    expect(page.locator("article").first).to_be_visible()',
      '    expect(page.locator("h2")).to_have_text(["Intro", "Pricing"])',
    ), PY);
    assert.deepEqual(ids(py), [['Order', 4], ['Order', 5], ['Order', 6]]);
  });

  // Order / fail
  // allow: Order Order
  it('should report Order when a section locator in a const is picked by position or a mapped list of texts is compared', () => {
    const f = run(ui(
      "  const sections = page.locator('section');",
      '  await expect(sections.nth(1)).toBeVisible();',
      "  await expect(page.locator('h1').last()).toBeVisible();",
      "  const titles = await page.locator('h2').allTextContents();",
      "  expect(titles.map(t => t.trim())).toEqual(['A', 'B']);",
    ));
    assert.deepEqual(ids(f), [['Order', 4], ['Order', 5], ['Order', 7]]);
    assert.deepEqual(ids(run(src('def test_should_a_when_b(page):', '    page.goto("/")', '    expect(page.locator("#x")).to_be_visible()', '    sel = "main section:nth-of-type(2)"'), PY)), [['Order', 4]]);
  });

  // Order / edge
  // allow: Order Order
  it('should follow the whole chain when calls and properties link the section, and stop at an index, a paren or the end of the test', () => {
    const f = run(ui(
      "  await expect(page.locator('section').locator('li').first()).toBeVisible();",
      "  await expect(locator['section'].first()).toBeVisible();",
    ));
    assert.deepEqual(ids(f), [['Order', 3]]);
    assert.deepEqual(ids(run(src('def test_should_a_when_b(page):', '    page.goto("/")', '    item = (page.locator("section").first', '        .locator("li").nth(1))', '    expect(item).to_be_visible()'), PY)),
      [['Order', 3], ['Order', 4]]);
    assert.deepEqual(run(src(...ui("  await expect(page.locator('#a')).toBeVisible();").split('\n'), '`main :nth-child(2)`'), { lang: 'js', file: 'a.spec.js' }), []);
    assert.deepEqual(run(src("test('should a when b', async ({ page }) => { await page.goto('/'); await expect(page.locator('#a')).toBeVisible() })':nth-child(2)'"), { lang: 'js', file: 'a.spec.js' }), []);
  });

  // Order / edge
  it('should report Order only for the role query when a bare role query and a locator with a variable selector are picked by position', () => {
    const f = run(ui('  await expect(page.locator(sel).nth(1)).toBeVisible();', "  await expect(getByRole('region').nth(1)).toBeVisible();"));
    assert.deepEqual(ids(f), [['Order', 4]]);
  });

  // Order / happy
  it('should report nothing when sections are found by role and name, or a list of items is picked by position', () => {
    assert.deepEqual(run(ui(
      "  await expect(page.getByRole('heading', { name: 'Pricing' })).toBeVisible();",
      "  await expect(page.locator('h2')).toHaveText('Intro');",
      "  await expect(page.locator('li.item').nth(2)).toHaveText('Milk');",
      "  expect(await page.locator('h2').allTextContents()).toEqual(['Intro']);",
      "  await expect(page.locator('#cart')).toMatchAriaSnapshot('x');",
    )), []);
  });

  // Order / edge
  it('should drop Order when a valid allow tag names a DoD item that asks for the order', () => {
    const text = src("// allow: Order AC3", "test('should sort the table when loaded', async ({ page }) => {", "  await page.goto('/');", "  expect(await page.locator('h2').allTextContents()).toEqual(['A', 'B']);", '});');
    assert.deepEqual(run(text, { allow: new Set(['AC3']) }), []);
    assert.deepEqual(ids(run(text, { allow: new Set(['AC4']) })), [['AllowId', 1], ['Order', 4]]);
  });
});

describe('a UI test that checks state after an action', () => {
  // UiState / fail
  it('should report UiState when a page test does no user action', () => {
    const f = run(src("test('should show the page when it loads', async ({ page }) => {", "  await expect(page.getByText('Shop')).toBeVisible();", '});'));
    assert.deepEqual(ids(f), [['UiState', 1]]);
    assert.match(f[0].message, /action/);
    assert.deepEqual(ids(run(src('def test_should_a_when_b(page):', '    expect(page.get_by_text("Shop")).to_be_visible()'), PY)), [['UiState', 1]]);
  });

  // UiState / fail
  it('should report UiState when no assert follows the last action', () => {
    const f = run(ui("  await expect(page.getByText('Shop')).toBeVisible();", "  await page.getByRole('button').click();"));
    assert.deepEqual(ids(f), [['UiState', 1]]);
    assert.match(f[0].message, /after the last action/);
    assert.deepEqual(ids(run(src("it('should a when b', () => {", "  cy.visit('/');", "  cy.get('h1').should('be.visible');", "  cy.get('button').click();", '});'), { lang: 'js', file: 'a.cy.js' })), [['UiState', 1]]);
  });

  // UiState / fail
  it('should keep the order inside a helper when the helper asserts before or after its own action', () => {
    const helper = body => src(`async function step(page) { ${body} }`, "test('should a when b', async ({ page }) => {", "  await page.goto('/');", '  await step(page);', '});');
    assert.deepEqual(run(helper("await page.click('#a'); await expect(page.locator('#c')).toHaveText('1');")), []);
    assert.deepEqual(ids(run(helper("await expect(page.locator('#c')).toHaveText('1'); await page.click('#a');"))), [['UiState', 2]]);
    const later = src("async function check(page) { await expect(page.locator('#c')).toHaveText('1'); }", "test('should a when b', async ({ page }) => {", "  await page.goto('/');", '  await check(page);', "  await page.click('#a');", '});');
    assert.deepEqual(ids(run(later)), [['UiState', 2]]);
  });

  // UiState / happy
  it('should report nothing when the test acts and then asserts state, also through a helper', () => {
    assert.deepEqual(run(ui("  await page.getByRole('button', { name: 'Add' }).click();", "  await expect(page.getByTestId('count')).toHaveText('1');")), []);
    assert.deepEqual(run(src(
      'async function addItem(page) { await page.goto("/"); await page.click("#add"); }',
      "test('should count when added', async ({ page }) => {",
      '  await addItem(page);',
      "  await expect(page.getByTestId('count')).toHaveText('1');",
      '});',
    )), []);
  });

  // UiState / edge
  it('should report nothing when a unit test or an HTTP-only test has no user action', () => {
    assert.deepEqual(run(src("test('should add when two', () => { expect(add(1, 1)).toBe(2); });")), []);
    const smoke = run(src(
      "test('should serve the page when asked', async ({ request }) => {",
      "  const res = await request.get('/');",
      '  expect(res.status()).toBe(200);',
      "  expect(res.headers()['content-type']).toContain('text/html');",
      "  expect(await res.text()).toContain('<title>Shop</title>');",
      '});',
    ));
    assert.deepEqual(smoke, []);
  });
});

describe('a smoke test over HTTP', () => {
  // Smoke / fail
  it('should report Smoke when an HTTP-only test asserts only the status', () => {
    const f = run(src("test('should serve the page when asked', async ({ request }) => {", "  const res = await request.get('/');", '  expect(res.status()).toBe(200);', '  await expect(res).toBeOK();', '});'));
    assert.deepEqual(ids(f), [['Smoke', 1]]);
    assert.match(f[0].message, /asserts only the status/);
    assert.match(f[0].fix, /body/);
  });

  // Smoke / fail
  it('should report Smoke when every assert of a fetch test reads the status, ok or statusCode', () => {
    const f = run(src(
      "test('should serve the page when fetched', async () => {",
      '  const res = await fetch(URL);',
      '  assert.ok(res.ok);',
      '  assert.equal(res.status, 404);',
      '  assert.equal(res.statusCode, 404);',
      '});',
    ), { lang: 'js', file: 'smoke.test.js' });
    assert.deepEqual(ids(f), [['Smoke', 1]]);
  });

  // Smoke / happy
  it('should report nothing when an HTTP-only test also asserts the body, a header or the html', () => {
    const head = ["test('should serve the item when fetched', async () => {", '  const res = await fetch(URL);', '  assert.equal(res.status, 200);'];
    const opts = { lang: 'js', file: 'api.test.js' };
    assert.deepEqual(run(src(...head, '  assert.deepEqual(await res.json(), { id: 1 });', '});'), opts), []);
    assert.deepEqual(run(src(...head, "  assert.equal(res.headers.get('x-id'), '1');", '});'), opts), []);
    assert.deepEqual(run(src(...head, '  assert.match(await res.text(), /Shop/);', '});'), opts), []);
  });

  // Smoke / edge
  it('should report only NoAssert when an HTTP test has no assert, and read Python requests the same way', () => {
    assert.deepEqual(ids(run(src("test('should serve the page when asked', async ({ request }) => {", "  await request.get('/');", '});'))), [['NoAssert', 1]]);
    assert.deepEqual(ids(run(src('def test_should_serve_when_asked():', '    r = requests.get(URL)', '    assert r.ok', '    assert r.status_code == 200'), PY)), [['Smoke', 1]]);
    assert.deepEqual(run(src('def test_should_serve_when_asked():', '    r = requests.get(URL)', '    assert r.status_code == 200', '    assert r.json() == {"id": 1}'), PY), []);
  });
});
