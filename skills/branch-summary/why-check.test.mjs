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
import { headingsOf, mergeSources, renderWhy } from './why-sources.mjs';

const here = (name) => new URL(name, import.meta.url);
const template = readFileSync(here('./report-template.html'), 'utf8');
const SCRIPT = fileURLToPath(here('./build-report.mjs'));

const WHY = '## Why\n\nReviewers guess. _(source: PR #5 body)_\n\n'
  + '## Expected outcome\n\n| Metric | Today | Target | Proven by |\n|---|---|---|---|\n| reports with the sections | 0 | every report | Check |\n\n_(source: PR #5 body)_\n\n'
  + '## If we do nothing\n\nunknown: ask the author\n\n'
  + '## How we know\n\n- `node --test skills/branch-summary`\n_(source: ADR 0015)_\n\n';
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
    const env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' }; // the English page: language is in language.test.mjs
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
    const env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en', ...extra };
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

// The real-run report (docs/verify RealRun, target B): an unknown reason followed by a guessed cost, and a How we know with no source.
const REAL_B_COST = 'unknown: no PR or issue; ask the author. Risk is that someone commits `node_modules/` or `.DS_Store` by accident.';
const REAL_B_HOW = 'create `node_modules/` and `.DS_Store`, then run `git status`. Both paths must be ignored.';
const withCost = (md, cost) => md.replace('unknown: ask the author\n', `${cost}\n`);
const GUESS = /section "If we do nothing" says unknown but adds a guess: write only the unknown line, or name the source of the text/;

describe('Unknown', () => {
  test('should refuse the section when a guess follows the unknown line on the next line', () => {
    const r = checkReport(withCost(FULL, 'unknown: no PR body or issue found; ask the author.\nLikely risk: these files get committed by mistake.'), on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), GUESS);
  });

  test('should refuse the section when a guess follows the unknown reason on the same line', () => {
    const r = checkReport(withCost(FULL, REAL_B_COST), on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), GUESS);
  });

  test('should refuse the fast-path line when a guess follows the unknown reason', () => {
    const r = checkReport(FAST.replace('**If we do nothing**: unknown: ask the author', `**If we do nothing**: ${REAL_B_COST}`), on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), GUESS);
  });

  test('should name not measurable when a guess follows a not measurable line', () => {
    const md = FULL.replace(/\| Metric[\s\S]*?\| Check \|\n/, 'not measurable: docs only\nIt will probably save an hour a week.\n');
    assert.match(checkReport(md, on).problems.join('\n'), /section "Expected outcome" says not measurable but adds a guess/);
  });

  test('should accept the unknown line when only a source tag and comments follow it', () => {
    for (const cost of ['unknown: no PR or issue; ask the author _(source: commit 7976033)_', 'unknown: ask the author\n<!-- todo -->\n_(source: commit 7976033)_',
      'unknown: see docs/verify/x.md for the cost, ask the author']) {
      assert.deepEqual(checkReport(withCost(FULL, cost), on), { ok: true, missing: [], problems: [] }, cost);
    }
  });

  test('should refuse the section when a guess is joined to the unknown reason by a semicolon', () => {
    for (const cost of ['unknown: no PR; risk is that files get committed', 'unknown: no PR or issue, the files may get committed',
      'unknown: ask the author; it could break the build', 'unknown: no source; probably minor', 'unknown: no source; likely a slower CI', 'unknown: no issue; users might leave']) {
      const r = checkReport(withCost(FULL, cost), on);
      assert.equal(r.ok, false, cost);
      assert.match(r.problems.join('\n'), GUESS, cost);
    }
  });

  test('should refuse the fast-path line when a guess is joined to the unknown reason by a semicolon', () => {
    const r = checkReport(FAST.replace('**If we do nothing**: unknown: ask the author', '**If we do nothing**: unknown: no PR; risk is that files get committed'), on);
    assert.match(r.problems.join('\n'), GUESS);
  });

  test('should accept an unknown reason that lists places with semicolons when it holds no guess word', () => {
    for (const cost of ['unknown: no PR body; no issue; no docs/verify or ADR states it; ask the author', 'unknown: no PR body, issue, docs/verify or ADR states it; ask the author or read the linked ticket',
      'unknown: ask the author what happens if the branch is not merged', 'unknown: ask the author which test or check proves it']) {
      assert.deepEqual(checkReport(withCost(FULL, cost), on), { ok: true, missing: [], problems: [] }, cost);
    }
  });

  test('should accept the unknown hints renderWhy writes when no source fills a section', () => {
    const md = HEAD + renderWhy(mergeSources([])) + '\n' + TAIL;
    assert.deepEqual(checkReport(md, on), { ok: true, missing: [], problems: [] });
  });

  test('should accept a table under not measurable when the section is Expected outcome', () => {
    const md = FULL.replace('| Metric | Today', 'not measurable: docs only\n\n| Metric | Today');
    assert.deepEqual(checkReport(md, on), { ok: true, missing: [], problems: [] });
  });
});

describe('Sources', () => {
  const NO_SOURCE = /section "How we know" names no source: .*_\(source: .*report-format\.md/;

  test('should name the section and report-format.md when a filled full-report section has no source tag', () => {
    const r = checkReport(FULL.replace('- `node --test skills/branch-summary`\n_(source: ADR 0015)_', REAL_B_HOW), on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), NO_SOURCE);
  });

  test('should refuse an outcome table when no source tag names where it came from', () => {
    const r = checkReport(FULL.replace('\n_(source: PR #5 body)_\n', '\n'), on);
    assert.match(r.problems.join('\n'), /section "Expected outcome" names no source/);
  });

  test('should refuse a fast-path line when it is filled without a source tag', () => {
    const r = checkReport(FAST.replace('**How we know**: unknown: read the rendered README', `**How we know**: ${REAL_B_HOW}`), on);
    assert.equal(r.ok, false);
    assert.match(r.problems.join('\n'), NO_SOURCE);
  });

  test('should accept the sections when renderWhy writes them from merged sources', () => {
    const merged = mergeSources([{ name: 'PR #5 body', kind: 'pr', body: '## Why\n\nPages are slow.\n\n## How we know\n\nThe load test.\nconflict: issue #2 says "x"\n' }]);
    for (const opts of [{}, { results: { file: 'docs/verify/x.md', outcomes: [{ metric: 'p95', today: '2 s', target: '1 s', provenBy: 'Load', result: 'met' }] } }, { lang: 'th' }]) {
      const md = HEAD + renderWhy(merged, opts) + '\n' + TAIL;
      assert.deepEqual(checkReport(md, on), { ok: true, missing: [], problems: [] }, md);
    }
  });

  test('should accept the results tag alone when the outcome table comes from docs/verify with no source text', () => {
    const md = HEAD + renderWhy(mergeSources([]), { results: { file: 'docs/verify/x.md', outcomes: [{ metric: 'm', today: '0', target: '1' }] } }) + '\n' + TAIL;
    assert.deepEqual(checkReport(md, on), { ok: true, missing: [], problems: [] });
  });
});

// after-B.first-draft.md of the real run: the fast-path lines plus ## sections.
const DRAFT_B = '# Ignore node_modules\n\n**Branch**: `chore/x` | **Base**: `origin/main` | **Files**: 1\n'
  + '**Why**: Files showed up in `git status`. _(source: commit 7976033)_\n**Expected outcome**: not measurable: housekeeping\n'
  + '**If we do nothing**: unknown: ask the author\n**How we know**: unknown: no test; ask the author\n\n'
  + '## Summary\n\nAdds two patterns.\n\n## Test Coverage\n\nNone.\n\n## Configuration and Documentation\n\n- `.gitignore`\n';
const LOOKS_FAST = 'this looks like the fast path (4 bold why lines) but has ## sections (## Summary, ## Test Coverage, ## Configuration and Documentation): '
  + 'remove the ## sections for the fast path, or write a full report with ## Why ... headings';

describe('FastPath', () => {
  test('should say the ## sections turn the fast path off when the 4 bold why lines sit next to ## sections', () => {
    const r = checkReport(DRAFT_B, on);
    assert.equal(r.ok, false);
    assert.ok(r.problems.includes(LOOKS_FAST), r.problems.join('\n'));
    assert.ok(!r.missing.includes('## Why'), r.missing.join());
  });

  test('should accept the same draft when its ## sections are removed', () => {
    assert.deepEqual(checkReport(DRAFT_B.slice(0, DRAFT_B.indexOf('## Summary')), on), { ok: true, missing: [], problems: [] });
  });
});

describe('Check', () => {
  test('should print the guess, the missing source and the fast-path hint on stderr and write no HTML when the CLI checks the real-run drafts', () => {
    const dir = mkdtempSync(join(tmpdir(), 'branch-summary-realrun-'));
    const env = { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' }; // the English page: language is in language.test.mjs
    delete env[WHY_FLAG];
    delete env.BRANCH_SUMMARY_FORMAT_CHECK_ENABLED;
    const full = withCost(FULL, REAL_B_COST).replace('- `node --test skills/branch-summary`\n_(source: ADR 0015)_', REAL_B_HOW);
    for (const [name, md, wants] of [['full', full, [GUESS, /section "How we know" names no source/]], ['draft', DRAFT_B, [/this looks like the fast path \(4 bold why lines\) but has ## sections \(## Summary/]]]) {
      const mdPath = join(dir, `${name}.md`), html = join(dir, `${name}.html`);
      writeFileSync(mdPath, md);
      const run = spawnSync(process.execPath, [SCRIPT, mdPath, html], { encoding: 'utf8', env });
      assert.equal(run.status, 1, run.stderr);
      for (const w of wants) assert.match(run.stderr, w);
      assert.match(run.stderr, /report-format\.md/);
      assert.ok(!existsSync(html));
    }
  });
});
