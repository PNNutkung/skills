// ADR 0026: the page language. REVIEW_PAGE_LANGUAGE (default th) picks <name>.<lang>.md; a missing copy falls back to English with a warning.
// flags: defaults (REVIEW_PAGE_LANGUAGE is passed in env objects, never read from process.env here)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_PAGE_LANGUAGE, PAGE_LANGUAGE_ENV, pageFor, pageLanguage, writePage } from './page.mjs';

const folder = () => mkdtempSync(join(tmpdir(), 'page-lang-'));
const doc = (d, files) => { for (const [n, t] of Object.entries(files)) writeFileSync(join(d, n), t); return join(d, 'report.md'); };
const html = r => readFileSync(r.page, 'utf8');

describe('page language flag', () => {
  // Default / happy
  it('should give th when REVIEW_PAGE_LANGUAGE is not set', () => {
    assert.equal(PAGE_LANGUAGE_ENV, 'REVIEW_PAGE_LANGUAGE');
    assert.equal(DEFAULT_PAGE_LANGUAGE, 'th');
    assert.equal(pageLanguage({}), 'th');
    assert.equal(pageLanguage(undefined), 'th');
  });

  // Flag / happy
  it('should give the code when REVIEW_PAGE_LANGUAGE holds 2 or 3 lowercase letters', () => {
    for (const v of ['en', 'th', 'ja', 'fil']) assert.equal(pageLanguage({ REVIEW_PAGE_LANGUAGE: v }), v);
  });

  // BadValue / fail
  it('should throw naming the flag, the value and the fix when REVIEW_PAGE_LANGUAGE is not a code', () => {
    for (const v of ['thai', 'TH', 'th-TH', '', ' ', 'e', 'engl', 't1', 'th\n']) {
      assert.throws(() => pageLanguage({ REVIEW_PAGE_LANGUAGE: v }),
        e => /REVIEW_PAGE_LANGUAGE/.test(e.message) && e.message.includes(JSON.stringify(v)) && /a language code such as th or en/.test(e.message), JSON.stringify(v));
    }
  });
});

describe('page in the chosen language', () => {
  // Default / happy
  it('should render the thai copy with thai labels when lang is th and the copy is there', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello', 'report.th.md': '# รายงาน\n\nสวัสดี' }), { lang: 'th' });
    assert.equal(r.pageWarning, undefined);
    assert.match(html(r), /<html lang="th"/);
    assert.match(html(r), /สวัสดี/);
    assert.match(html(r), /aria-label="ธีมมืด"/);
  });

  // Flag / happy
  it('should render the english file with no warning when lang is en even when a thai copy is there', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello', 'report.th.md': '# รายงาน\n\nสวัสดี' }), { lang: 'en' });
    assert.deepEqual(Object.keys(r), ['page']);
    assert.match(html(r), /<html lang="en"/);
    assert.ok(html(r).includes('hello') && !html(r).includes('สวัสดี'));
  });

  // Fallback / fail
  it('should render english with english labels and a warning naming the missing copy when the copy is not there', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello' }), { lang: 'th' });
    assert.ok(r.page, 'a page is still written');
    assert.equal(r.pageWarning, 'no report.th.md: wrote the English page; write the translation, then run the command again');
    assert.match(html(r), /<html lang="en"/);
    assert.match(html(r), /aria-label="Dark theme"/);
  });

  // Fallback / edge
  it('should not take another language copy when the chosen copy is missing', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello', 'report.ja.md': '# 報告\n\nこんにちは' }), { lang: 'th' });
    assert.ok(html(r).includes('hello') && !html(r).includes('こんにちは'));
    assert.match(r.pageWarning, /^no report\.th\.md/);
  });

  // Labels / edge
  it('should use english labels and the copy body when the language has no label set', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello', 'report.ja.md': '# 報告\n\nこんにちは' }), { lang: 'ja' });
    assert.equal(r.pageWarning, undefined);
    assert.match(html(r), /<html lang="ja"/);
    assert.match(html(r), /こんにちは/);
    assert.match(html(r), /aria-label="Dark theme"/);
  });

  // Fallback / edge
  it('should keep the ADR 0025 rule of the only copy when no lang is given', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# Report\n\nhello', 'report.th.md': '# รายงาน\n\nสวัสดี' }));
    assert.match(html(r), /สวัสดี/);
    assert.equal(r.pageWarning, undefined);
  });

  // Flag / edge
  it('should render the markdown itself with its labels and no warning when it is already written in the chosen language', () => {
    const d = folder();
    const r = writePage(doc(d, { 'report.md': '# รายงาน\n\nสวัสดี' }), { lang: 'th', sourceLang: 'th' });
    assert.deepEqual(Object.keys(r), ['page']);
    assert.match(html(r), /<html lang="th"/);
    assert.match(html(r), /aria-label="ธีมมืด"/);
  });

  // Compat / happy
  it('should leave the markdown and its copy byte for byte the same when pages are written in any language', () => {
    const d = folder();
    const files = { 'report.md': '# Report\n\nhello\n', 'report.th.md': '# รายงาน\n\nสวัสดี\n' };
    const md = doc(d, files);
    for (const lang of ['th', 'en', 'ja', undefined]) writePage(md, { lang });
    for (const [n, t] of Object.entries(files)) assert.equal(readFileSync(join(d, n), 'utf8'), t);
  });

  // Fallback / edge
  it('should say on stderr that the page was written in english when the copy is missing', () => {
    const d = folder();
    const md = doc(d, { 'report.md': '# Report\n\nhello' });
    const writes = [];
    const write = process.stderr.write;
    process.stderr.write = s => { writes.push(String(s)); return true; };
    try { pageFor(true, md, { lang: 'th' }); } finally { process.stderr.write = write; }
    assert.deepEqual(writes, ['warning: HTML page: no report.th.md: wrote the English page; write the translation, then run the command again\n']);
  });
});
