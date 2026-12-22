// report-page.mjs: the review report the lead writes with the Write tool gets its HTML page next to it (ADR 0025).
// ZT_REVIEW_HTML_ENABLED=false writes no page; a bad value or a missing argument exits 2.
// flags: defaults (the page flag is the one under test)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { optionalModule } from './report-page.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'report-page.mjs');
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'ZT_REVIEW_HTML_ENABLED' && k !== 'REVIEW_PAGE_LANGUAGE'));
const cli = (args, extra = {}, path = CLI) => {
  const r = spawnSync(process.execPath, [path, ...args], { env: { ...env, ...extra }, encoding: 'utf8' });
  return { code: r.status, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
};
const report = () => {
  const d = realpathSync(mkdtempSync(join(tmpdir(), 'zt-page-')));
  writeFileSync(join(d, 'review.md'), '# Review of PR 7\n\n## Verdict\n\nblock: `x <script>` in a.js:3\n');
  return d;
};

describe('zero-trust-review report page', () => {
  // Pages / happy
  it('should write the page next to the report and print its path when the report exists', () => {
    const d = report();
    const r = cli([join(d, 'review.md')], { REVIEW_PAGE_LANGUAGE: 'en' });
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, { page: join(d, 'review.html') });
    const html = readFileSync(r.json.page, 'utf8');
    assert.ok(html.includes('<title>Review of PR 7</title>'));
    assert.ok(html.includes('<code>x &lt;script&gt;</code>'));
  });

  // Fail / fail
  it('should print a warning and exit 0 when the report cannot be read', () => {
    const d = report();
    const r = cli([join(d, 'gone.md')]);
    assert.equal(r.code, 0);
    assert.match(r.json.pageWarning, /cannot render/);
  });

  // Flags / fail
  it('should write no page when ZT_REVIEW_HTML_ENABLED is false', () => {
    const d = report();
    const r = cli([join(d, 'review.md')], { ZT_REVIEW_HTML_ENABLED: 'false' });
    assert.equal(r.code, 0);
    assert.deepEqual(r.json, {});
    assert.deepEqual(readdirSync(d), ['review.md']);
  });

  // Alone / fail
  // allow: Blank Imports
  it('should warn and exit 0 when the skill is installed without the review-page skill', () => {
    const alone = mkdtempSync(join(tmpdir(), 'zt-alone-'));
    cpSync(join(dirname(CLI), '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    const d = report();
    const r = cli([join(d, 'review.md')], {}, join(alone, 'skills', 'zero-trust-review', 'report-page.mjs'));
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, { pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' });
    assert.deepEqual(readdirSync(d), ['review.md']);
  });

  // Pages / edge
  it('should print nothing and exit 0 when another script imports it', () => {
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(CLI)});`], { env, encoding: 'utf8' });
    assert.deepEqual([r.status, r.stdout, r.stderr], [0, '', '']);
  });

  // Flags / edge
  it('should exit 2 when ZT_REVIEW_HTML_ENABLED has a bad value or no report is named', () => {
    const d = report();
    const bad = cli([join(d, 'review.md')], { ZT_REVIEW_HTML_ENABLED: 'off' });
    assert.equal(bad.code, 2);
    assert.match(bad.err, /ZT_REVIEW_HTML_ENABLED=off is not valid/);
    assert.equal(cli([]).code, 2);
  });
  // AllSkills / happy
  it('should exit 3 naming review.th.md with no page, then render the thai copy, when REVIEW_PAGE_LANGUAGE is unset', () => {
    const d = report();
    const fb = cli([join(d, 'review.md')]);
    assert.equal(fb.code, 3, fb.err);
    assert.equal(fb.json.translate, join(d, 'review.th.md'));
    assert.equal(fb.json.page, undefined);
    writeFileSync(join(d, 'review.th.md'), '# รีวิว PR 7\n\nบล็อก\n');
    const r = cli([join(d, 'review.md')]);
    assert.equal(r.code, 0, r.err);
    assert.deepEqual(r.json, { page: join(d, 'review.html') });
    assert.match(readFileSync(r.json.page, 'utf8'), /<html lang="th"[\s\S]*รีวิว PR 7/);
  });

  // BadValue / fail
  it('should exit 2 naming the fix and write no page when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const d = report();
    const r = cli([join(d, 'review.md')], { REVIEW_PAGE_LANGUAGE: 'thai' });
    assert.equal(r.code, 2);
    assert.match(r.err, /REVIEW_PAGE_LANGUAGE="thai" is not valid/);
    assert.ok(!readdirSync(d).includes('review.html'));
  });
});

describe('optionalModule', () => {
  // Imports / edge
  it('should give the review-page module when it is installed and null when the module is not there', async () => {
    assert.equal(typeof (await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href)).writePage, 'function');
    assert.equal(await optionalModule(new URL('./no-such-module.mjs', import.meta.url).href), null);
  });
});
