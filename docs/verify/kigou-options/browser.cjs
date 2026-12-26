// DoD item Browser of ADR 0047: the page of q8.md in a real browser, at phone and computer width, light and dark. Needs Playwright with Chromium.
// Run: node docs/verify/kigou-options/browser.cjs
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kigou-options-')), at = name => path.join(dir, name);
const plain = 'Q9: no details here?\nsource: s\ndoing: d\nwhy: w\ngain: g\n(A) one\n  + p\n  - c\n(B) two\n  + p\n  - c\nrecommended: B, r\n';
// one word of 240 letters must wrap; Q9 has no details
fs.writeFileSync(at('q.md'), `${fs.readFileSync(path.join(__dirname, 'q8.md'), 'utf8').replace('◆ **เทสต์**', `◆ ${'x'.repeat(240)}\n◆ **เทสต์**`)}\n${plain}`);
execFileSync('node', [path.join(__dirname, '../../../skills/review-page/review-page.mjs'), 'page', at('q.md')], { env: { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' } });

const look = () => {
  const cut = [...document.querySelectorAll('.item *')].filter(e => getComputedStyle(e).display !== 'inline' && e.tagName !== 'INPUT' && e.clientWidth && e.scrollWidth > e.clientWidth + 1);
  const color = s => getComputedStyle(document.querySelector(s), '::before').color;
  return { sideways: document.documentElement.scrollWidth - innerWidth, cut: cut.length, plus: color('.opt li.pro'), minus: color('.opt li.con'), rows: document.querySelectorAll('.opt .details p').length };
};
(async () => {
  const browser = await chromium.launch();
  let bad = 0;
  for (const width of [360, 1100]) for (const dark of [false, true]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`file://${at('q.html')}`);
    if (dark) await page.click('#theme');
    await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
    const seen = await page.evaluate(look), line = () => page.textContent('#out');
    await page.locator('[data-item=Q8] .opt').nth(1).click();
    const tapB = await line();
    await page.locator('[data-item=Q8] .opt .details p.k1').first().click();
    const tapDetailOfA = await line();
    const ok = seen.sideways <= 0 && seen.cut === 0 && seen.rows > 10 && !errors.length && tapB.startsWith('Q8 B') && tapDetailOfA.startsWith('Q8 A');
    if (!ok) bad++;
    console.log(`${ok ? 'ok' : 'BAD'}: ${JSON.stringify({ width, dark, ...seen, tapB, tapDetailOfA, errors })}`);
    await page.close();
  }
  await browser.close();
  console.log(`views that are right: ${4 - bad} of 4`);
  process.exitCode = bad ? 1 : 0;
})();
