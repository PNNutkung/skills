// One question page from start to end with no flag set: the page waits for its copy, names the agent that writes it, and then shows the copy.
// flags: defaults
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./review-page.mjs', import.meta.url));
const QUESTIONS = `brief: The work is an export of reports.

Q1: How many rows?
source: ticket line 3 does not say
doing: set the largest export
why: a big export can stop the server
gain: each export ends
(A) all rows
  + nothing is lost
  - a long request can time out
(B) 10,000 rows
  + fast
  - a big report is not complete
recommended: B, a long request can time out
`;

// Translator / happy
// allow: Kill Translator
test('should name the translator agent and then show its copy when a question page is made with no flag set', t => {
  const dir = mkdtempSync(join(tmpdir(), 'review-defaults-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('REVIEW_PAGE_')));
  const file = join(dir, 'questions.md'), page = () => { const r = spawnSync(process.execPath, [CLI, 'page', file], { env, encoding: 'utf8' }); return { code: r.status, out: JSON.parse(r.stdout) }; };
  writeFileSync(file, QUESTIONS);
  const first = page();
  assert.deepEqual([first.code, first.out.translate, first.out.translator.agent], [3, join(dir, 'questions.th.md'), 'pnnutkung-skills:page-translator']);
  assert.ok(first.out.translator.prompt.includes(file) && first.out.translator.prompt.includes(first.out.translate), first.out.translator.prompt);
  writeFileSync(first.out.translate, QUESTIONS.replace('How many rows?', 'ส่งออกกี่แถว'));
  const again = page();
  assert.equal(again.code, 0, JSON.stringify(again.out));
  assert.match(readFileSync(again.out.page, 'utf8'), /<html lang="th"[\s\S]*ส่งออกกี่แถว/);
});
