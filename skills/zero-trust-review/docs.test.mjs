// Keeps SKILL.md and the reference files it moved text into in step (ADR 0022). Run: node --test docs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const skill = readFileSync(join(HERE, 'SKILL.md'), 'utf8');
const report = readFileSync(join(HERE, 'report.md'), 'utf8');

test('should keep the Step 4 heading and a link to report.md when the report format lives in report.md', () => {
  assert.match(skill, /^## Step 4 — Write the report to the OS temp directory$/m);
  assert.match(skill, /\[`report\.md`\]\(\.\/report\.md\)/);
  assert.doesNotMatch(skill, /^1\. \*\*Critical Blockers\*\*/m, 'the section list is not in SKILL.md twice');
});

test('should hold the report path, the 8 sections and the verdict rule when report.md is read', () => {
  assert.ok(report.includes('REPORT="${TMPDIR:-/tmp}/review-'), 'report path');
  const sections = [...report.matchAll(/^(\d)\. \*\*([^*]+)\*\*/gm)].map(m => `${m[1]} ${m[2]}`);
  assert.deepEqual(sections, ['1 Critical Blockers', '2 Test Coverage, Integrity and Flakiness', '3 Duplication and Reuse', '4 Production and Operational Readiness', '5 Refactoring Recommendations (separate CR)', '6 Grilling and Ambiguities', '7 Minor / Nitpicks', '8 Verdict']);
  assert.match(report, /^Verdict rule: any unresolved Critical Blocker is `BLOCKED`/m);
});

test('should ask for a summary table and one table row per finding when report.md is read', () => {
  assert.match(report, /\*\*Summary\*\* table, `Result` \| `Count`, one row each for `confirmed`, `plausible` and `refuted`/);
  assert.match(report, /`#` \| `Severity` \(`critical`, `high`, `medium`, `low`\) \| `Status` \(`confirmed`, `plausible`\) \| `Where` \(the permalink\) \| `Defect` \| `Failure scenario` \| `Fix`/);
});
