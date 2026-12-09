// ADR 0026 (amended): the branch-summary HTML report is in REVIEW_PAGE_LANGUAGE (default th), whatever language the chat is in.
// The report Markdown stays English; the agent writes <report>.<lang>.md next to it and build-report.mjs renders that copy.
// flags: defaults (each test sets REVIEW_PAGE_LANGUAGE itself or drops it)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./build-report.mjs', import.meta.url));
const REPORT = '# Branch summary\n\n**Branch**: feat/x\n';
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'REVIEW_PAGE_LANGUAGE' && !k.startsWith('BRANCH_SUMMARY_')));
const build = (dir, extra = {}) => {
  const r = spawnSync(process.execPath, [SCRIPT, join(dir, 'report.md'), join(dir, 'report.html')],
    { encoding: 'utf8', env: { ...env, BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: 'false', ...extra } });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const folder = () => { const d = mkdtempSync(join(tmpdir(), 'bs-lang-')); writeFileSync(join(d, 'report.md'), REPORT); return d; };
const data = html => JSON.parse(html.match(/<script type="application\/json" id="md-source">([\s\S]*?)<\/script>/)[1]);

describe('branch-summary report language', () => {
  // BranchSum / fail
  it('should exit 3, write no HTML and name report.th.md when REVIEW_PAGE_LANGUAGE is unset and there is no thai copy', () => {
    const d = folder();
    const r = build(d);
    assert.equal(r.code, 3, r.err);
    assert.ok(r.err.includes(`write ${join(d, 'report.th.md')} in th (REVIEW_PAGE_LANGUAGE), then run build-report.mjs again`), r.err);
    assert.ok(!existsSync(join(d, 'report.html')));
  });

  // BranchSum / happy
  it('should render the thai copy with lang th when REVIEW_PAGE_LANGUAGE is unset and report.th.md is there', () => {
    const d = folder();
    writeFileSync(join(d, 'report.th.md'), '# สรุป branch\n\n**Branch**: feat/x\n');
    const r = build(d);
    assert.equal(r.code, 0, r.err);
    const html = readFileSync(join(d, 'report.html'), 'utf8');
    assert.match(html, /<html lang="th"/);
    assert.equal(data(html), '# สรุป branch\n\n**Branch**: feat/x\n');
  });

  // BranchSum / edge
  it('should exit 3 and remove the old page when the thai copy is older than the report', () => {
    const d = folder();
    writeFileSync(join(d, 'report.th.md'), '# สรุป\n');
    assert.equal(build(d).code, 0);
    utimesSync(join(d, 'report.th.md'), new Date(2020, 0, 1), new Date(2020, 0, 1));
    const r = build(d);
    assert.equal(r.code, 3, r.err);
    assert.match(r.err, /report\.th\.md is older than report\.md/);
    assert.ok(!existsSync(join(d, 'report.html')));
  });

  // BranchSum / happy
  it('should render the english report with lang en when REVIEW_PAGE_LANGUAGE is en', () => {
    const d = folder();
    const r = build(d, { REVIEW_PAGE_LANGUAGE: 'en' });
    assert.equal(r.code, 0, r.err);
    const html = readFileSync(join(d, 'report.html'), 'utf8');
    assert.match(html, /<html lang="en"/);
    assert.equal(data(html), REPORT);
  });

  // BranchSum / fail
  it('should exit 2 naming the fix and write no HTML when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const d = folder();
    const r = build(d, { REVIEW_PAGE_LANGUAGE: 'thai' });
    assert.equal(r.code, 2);
    assert.match(r.err, /REVIEW_PAGE_LANGUAGE="thai" is not valid/);
    assert.ok(!existsSync(join(d, 'report.html')));
  });
});
