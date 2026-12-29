// Real run for the item Look: the question page in Chromium at 390 and 1100 px, light and dark, with a row open and a decision changed.
const { execFileSync } = require('node:child_process');
const { copyFileSync, mkdtempSync, readFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'decided-look-')), file = join(dir, 'questions.md'), cli = join(__dirname, '../../../skills/review-page/review-page.mjs');
  const env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' };
  copyFileSync(join(__dirname, 'questions.md'), file);
  execFileSync(process.execPath, [cli, 'page', file], { env });
  const browser = await chromium.launch();
  let bad = 0, line = '';
  for (const [name, width] of [['phone', 390], ['computer', 1100]]) for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.on('pageerror', e => { bad++; console.log('page error', e.message); });
    await page.goto(`file://${join(dir, 'questions.html')}`);
    if (theme === 'dark') await page.click('#theme');
    for (const id of ['D1', 'D2']) await page.locator(`[data-decision=${id}] summary`).click();
    await page.locator('[data-decision=D1] label').nth(1).click();
    const r = await page.evaluate(() => {
      const lum = c => { const v = c.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
      const back = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === 255) return c.slice(0, 3); } return [255, 255, 255]; };
      let min = 99, texts = 0;
      for (const e of document.querySelectorAll('.decs *, .ask, .bar output')) {
        if (![...e.childNodes].some(x => x.nodeType === 3 && x.data.trim()) || !e.checkVisibility()) continue;
        const a = lum(rgb(getComputedStyle(e).color).slice(0, 3)), b = lum(back(e));
        texts++;
        min = Math.min(min, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
      }
      return { line: document.getElementById('out').textContent, sideways: document.documentElement.scrollWidth - innerWidth, contrast: Math.floor(min * 100) / 100, texts, theme: document.documentElement.dataset.theme ?? 'light' };
    });
    console.log(name, `${width}px`, theme, JSON.stringify(r));
    if (r.sideways > 0 || r.contrast < 4.5 || r.texts < 10 || r.theme !== theme) bad++;
    line = r.line;
    if (name === 'phone' && theme === 'light') await page.screenshot({ path: join(__dirname, 'phone-light.png'), fullPage: true, animations: 'disabled' });
  }
  await browser.close();
  const saved = JSON.parse(execFileSync(process.execPath, [cli, 'answers', file, '--line', line], { env, encoding: 'utf8' }));
  const text = readFileSync(join(dir, 'questions.md').replace('questions.md', 'answers.decided.md'), 'utf8').split('\n')[0];
  console.log(`copied line "${line}" -> answers.decided.md "${text}"`);
  if (!saved.ok || text !== 'D1: B') bad++;
  console.log(bad ? `look: ${bad} problems` : 'look: 4 views, no sideways scroll, contrast 4.5 or more');
  process.exit(bad ? 1 : 0);
})();
