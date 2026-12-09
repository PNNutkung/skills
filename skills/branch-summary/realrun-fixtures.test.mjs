// node --test skills/branch-summary/realrun-fixtures.test.mjs
// Real agent output from the ADR 0015 RealRun (claude -p on a branch with no PR body), kept word for word under fixtures/realrun/.
// Each report showed a bug the unit tests missed, or passed on the last run; build-report.mjs must keep giving the same verdict and message,
// so the next change to the check is tested against what an agent really wrote (retro P2).
// flags: BRANCH_SUMMARY_FORMAT_CHECK_ENABLED and BRANCH_SUMMARY_WHY_ENABLED are set to true for every run, whatever the outer env says.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'node:test';

const SCRIPT = fileURLToPath(new URL('./build-report.mjs', import.meta.url));
const fixture = (name) => fileURLToPath(new URL(`./fixtures/realrun/${name}`, import.meta.url));
const ENV = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en', BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: 'true', BRANCH_SUMMARY_WHY_ENABLED: 'true' };

function build(name) {
  const html = join(mkdtempSync(join(tmpdir(), 'branch-summary-realrun-')), 'report.html');
  const r = spawnSync(process.execPath, [SCRIPT, fixture(name), html], { encoding: 'utf8', env: ENV });
  return { status: r.status, stderr: r.stderr, built: existsSync(html) };
}

describe('RealRun fixtures', () => {
  test('should refuse the report and name the guess and the missing source when the agent wrote a guess after unknown (after-B.md, run 2)', () => {
    const r = build('after-B.md');
    assert.equal(r.status, 1, r.stderr);
    assert.equal(r.built, false);
    assert.match(r.stderr, /section "If we do nothing" says unknown but adds a guess: write only the unknown line, or name the source of the text/);
    assert.match(r.stderr, /section "How we know" names no source: end it with _\(source: /);
    assert.doesNotMatch(r.stderr, /section "Why"/);
    assert.match(r.stderr, /Read report-format\.md \(Section 5, Template\)/);
  });

  test('should refuse the report and say the ## sections turned the fast path off when the agent wrote 4 bold why lines next to ## sections (after-B.first-draft.md)', () => {
    const r = build('after-B.first-draft.md');
    assert.equal(r.status, 1, r.stderr);
    assert.equal(r.built, false);
    assert.match(r.stderr, /this looks like the fast path \(4 bold why lines\) but has ## sections \(## Summary, ## Test Coverage, ## Configuration and Documentation\): remove the ## sections for the fast path, or write a full report with ## Why \.\.\. headings/);
    assert.doesNotMatch(r.stderr, /missing.*## Why/);
  });

  test('should build the report with no message when the agent wrote the fast path with sources and unknown lines (after-B.run4a.md, run 4)', () => {
    const r = build('after-B.run4a.md');
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.built, true);
    assert.equal(r.stderr, '');
  });
});
