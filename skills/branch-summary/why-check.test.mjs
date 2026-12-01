// node --test skills/branch-summary/why-check.test.mjs
// The why part of the build-report gate (ADR 0015): checkReport with why on, whyEnabled, and the CLI around them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'node:test';

import { buildReport, checkReport, whyEnabled, WHY_FLAG } from './build-report.mjs';
import { headingsOf } from './why-sources.mjs';

const here = (name) => new URL(name, import.meta.url);
const template = readFileSync(here('./report-template.html'), 'utf8');
const SCRIPT = fileURLToPath(here('./build-report.mjs'));

const WHY = '## Why\n\nReviewers guess. _(source: PR #5 body)_\n\n'
  + '## Expected outcome\n\n| Metric | Today | Target | Proven by |\n|---|---|---|---|\n| reports with the sections | 0 | every report | Check |\n\n'
  + '## If we do nothing\n\nunknown: ask the author\n\n'
  + '## How we know\n\n- `node --test skills/branch-summary`\n\n';
const HEAD = '# Add a cache\n\n**Branch**: `feat/cache` | **Base**: `main` | **Commits**: 2 | **Files**: 4\n\n';
const TAIL = '## Summary\n\nAdds a cache.\n\n## Test Coverage\n\n- all covered\n';
const FULL = HEAD + WHY + TAIL;
const FAST_WHY = '**Why**: unknown: no PR found _(source: commit a1b2c3d)_\n**Expected outcome**: not measurable: text fix\n**If we do nothing**: unknown: ask the author\n**How we know**: unknown: read the rendered README\n';
const FAST = '# Fix a typo\n**Branch**: `fix/typo` | **Base**: `main` | **Files**: 1\n\n' + FAST_WHY + '\nFixes a typo.\n\n**Files**: `README.md`: typo\n';
const on = { why: true };
const HEADINGS = { en: headingsOf('en'), th: headingsOf('th') };

describe('Sections', () => {
  test('should accept a full report when the 4 sections sit between the Branch line and Summary', () => {
    assert.deepEqual(checkReport(FULL, on), { ok: true, missing: [], problems: [] });
  });

  test('should accept the DoD parts when they follow the 4 sections before Summary', () => {
    const parts = '## Definition of Done\n\n- [x] A: a — pass\n\n## Feature flag\n\n`X` _(source: ADR 0012)_\n\n';
    assert.equal(checkReport(HEAD + WHY + parts + TAIL, on).ok, true);
  });

  test('should name the order when the sections are out of order or not first', () => {
    const swapped = FULL.replace('## Why', '## TMP').replace('## How we know', '## Why').replace('## TMP', '## How we know');
    const r = checkReport(swapped, on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), /in this order: Why, Expected outcome, If we do nothing, How we know/);
    assert.equal(checkReport(HEAD + '## Diagrams\n\nx\n\n' + WHY + TAIL, on).ok, false);
  });

  test('should refuse the sections when they come after Summary', () => {
    const r = checkReport(HEAD + TAIL + '\n' + WHY, on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), /before ## Summary/);
  });
});

describe('Check', () => {
  test('should name each missing section when the report has none of them', () => {
    const r = checkReport(HEAD + TAIL, on);
    assert.deepEqual(r.missing, ['## Why', '## Expected outcome', '## If we do nothing', '## How we know']);
    assert.equal(r.ok, false);
  });

  test('should name an empty section when a heading has no text under it', () => {
    const r = checkReport(FULL.replace('Reviewers guess. _(source: PR #5 body)_', '<!-- todo -->'), on);
    assert.match(r.problems.join('\n'), /"Why" is empty/);
  });

  test('should count unknown and not measurable with a reason as filled when the value is not known', () => {
    const md = FULL.replace(/\| Metric[\s\S]*?\| Check \|\n/, 'not measurable: docs only\n').replace('Reviewers guess.', 'unknown: no PR body');
    assert.deepEqual(checkReport(md, on), { ok: true, missing: [], problems: [] });
  });

  test('should refuse unknown or not measurable when no reason follows the colon', () => {
    assert.equal(checkReport(FULL.replace('Reviewers guess. _(source: PR #5 body)_', 'unknown:'), on).ok, false);
    assert.equal(checkReport(FULL.replace(/\| Metric[\s\S]*?\| Check \|\n/, 'not measurable:\n'), on).ok, false);
  });

  test('should refuse an outcome table without a target column when ticket-writer checks it', () => {
    const r = checkReport(FULL.replace('| Metric | Today | Target | Proven by |', '| Metric | Today | Goal | Proven by |'), on);
    assert.match(r.problems.join('\n'), /Expected outcome.*target/);
  });

  test('should ignore section headings inside fenced code when it looks for the sections', () => {
    const fenced = HEAD + '```markdown\n' + WHY + '```\n\n' + TAIL;
    assert.equal(checkReport(fenced, on).missing.length, 4);
  });
});

describe('FastPath', () => {
  test('should accept the fast path when it has the 4 bold lines, each filled', () => {
    assert.deepEqual(checkReport(FAST, on), { ok: true, missing: [], problems: [] });
  });

  test('should name the missing bold line when the fast path drops one', () => {
    const r = checkReport(FAST.replace(/^\*\*How we know\*\*:.*\n/m, ''), on);
    assert.deepEqual(r.missing, ['**How we know**:']);
  });

  test('should refuse an empty bold line or the lines out of order when the fast path is checked', () => {
    assert.match(checkReport(FAST.replace('**Why**: unknown: no PR found _(source: commit a1b2c3d)_', '**Why**:'), on).problems.join('\n'), /"Why" is empty/);
    const lines = FAST_WHY.trim().split('\n');
    assert.equal(checkReport(FAST.replace(FAST_WHY, [lines[1], lines[0], lines[2], lines[3]].join('\n') + '\n'), on).ok, false);
  });
});

describe('Lang', () => {
  test('should accept Thai headings when the full report and the fast path are written in Thai', () => {
    let th = FULL;
    for (const k of ['why', 'outcome', 'cost', 'how']) th = th.replace(`## ${HEADINGS.en[k]}\n`, `## ${HEADINGS.th[k]}\n`);
    assert.deepEqual(checkReport(th, on), { ok: true, missing: [], problems: [] });
    let fast = FAST;
    for (const k of ['why', 'outcome', 'cost', 'how']) fast = fast.replace(`**${HEADINGS.en[k]}**:`, `**${HEADINGS.th[k]}**:`);
    assert.equal(checkReport(fast, on).ok, true);
  });
});

describe('Reuse', () => {
  test('should check only the headings when ticket-writer is not there', () => {
    const empty = FULL.replace('Reviewers guess. _(source: PR #5 body)_', '');
    assert.equal(checkReport(empty, on).ok, false);
    assert.deepEqual(checkReport(empty, { why: true, tw: null }), { ok: true, missing: [], problems: [] });
    assert.deepEqual(checkReport(HEAD + TAIL, { why: true, tw: null }).missing.length, 4);
  });

  test('should warn once on stderr and still build when the skill is installed without ticket-writer', () => {
    const dir = mkdtempSync(join(tmpdir(), 'branch-summary-alone-'));
    const skill = join(dir, 'skills', 'branch-summary');
    mkdirSync(skill, { recursive: true });
    for (const f of ['build-report.mjs', 'why-sources.mjs', 'sources.mjs', 'report-template.html']) copyFileSync(fileURLToPath(here(`./${f}`)), join(skill, f));
    const md = join(dir, 'r.md'), html = join(dir, 'r.html');
    writeFileSync(md, FULL.replace('Reviewers guess. _(source: PR #5 body)_', ''));
    const env = { ...process.env };
    delete env[WHY_FLAG];
    delete env.BRANCH_SUMMARY_FORMAT_CHECK_ENABLED;
    const run = spawnSync(process.execPath, [join(skill, 'build-report.mjs'), md, html], { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stderr.split('\n').filter(l => /ticket-writer/.test(l)).length, 1);
    assert.ok(existsSync(html));
  });
});

describe('Flag', () => {
  test('should read true or false in any case and default to true when the value is unset or empty', () => {
    assert.equal(WHY_FLAG, 'BRANCH_SUMMARY_WHY_ENABLED');
    for (const v of [undefined, '', ' ', 'true', 'TRUE', ' True ']) assert.equal(whyEnabled({ [WHY_FLAG]: v }), true, String(v));
    for (const v of ['false', 'FALSE', ' False ']) assert.equal(whyEnabled({ [WHY_FLAG]: v }), false, v);
    assert.equal(whyEnabled({}), true);
  });

  test('should throw an error that names true and false when the value is anything else', () => {
    for (const v of ['yes', '1', 'off']) assert.throws(() => whyEnabled({ [WHY_FLAG]: v }), new RegExp(`${WHY_FLAG}=${v} is not valid: use true or false`));
  });

  const cli = (markdown, extra) => {
    const dir = mkdtempSync(join(tmpdir(), 'branch-summary-why-'));
    const md = join(dir, 'r.md'), html = join(dir, 'r.html');
    writeFileSync(md, markdown);
    const env = { ...process.env, ...extra };
    for (const [k, v] of Object.entries(extra)) if (v === undefined) delete env[k];
    return { run: spawnSync(process.execPath, [SCRIPT, md, html], { encoding: 'utf8', env }), html };
  };

  test('should refuse a report without the sections, name report-format.md and write no HTML when the flag is unset', () => {
    const { run, html } = cli(HEAD + TAIL, { [WHY_FLAG]: undefined, BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: undefined });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /## Why/);
    assert.match(run.stderr, /report-format\.md/);
    assert.ok(!existsSync(html));
  });

  test('should build the old report when the why flag is false', () => {
    const { run, html } = cli(HEAD + TAIL, { [WHY_FLAG]: 'false', BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: undefined });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(readFileSync(html, 'utf8'), buildReport(HEAD + TAIL, template));
  });

  test('should skip every check when the format check flag is false even with the why flag on', () => {
    const { run } = cli('# Only a title\n', { [WHY_FLAG]: 'true', BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: 'false' });
    assert.equal(run.status, 0, run.stderr);
  });

  test('should exit 2 naming the valid values and write nothing when the why flag is not true or false', () => {
    const { run, html } = cli(FULL, { [WHY_FLAG]: 'yes', BRANCH_SUMMARY_FORMAT_CHECK_ENABLED: undefined });
    assert.equal(run.status, 2);
    assert.match(run.stderr, /BRANCH_SUMMARY_WHY_ENABLED=yes is not valid: use true or false/);
    assert.ok(!existsSync(html));
  });
});
