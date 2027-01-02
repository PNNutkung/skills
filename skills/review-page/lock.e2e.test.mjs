// E2E (ADR 0054): 20 people answer at the same time with the command, and the page shows every answer.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./review-page.mjs', import.meta.url));
const TMP = mkdtempSync(join(tmpdir(), 'answers-people-'));
after(() => rmSync(TMP, { recursive: true, force: true }));
const command = (...argv) => new Promise(done => {
  execFile(process.execPath, [CLI, ...argv], { env: { ...process.env, REVIEW_PAGE_LANGUAGE: 'en' } }, (e, stdout) => done({ code: e ? e.code : 0, out: JSON.parse(stdout) }));
});
const question = id => `${id}: Colour of ${id}?
source: the design notes
doing: the page gets a colour
why: it has none
gain: people see it
(A) Blue
  + it is calm
  - it is cold
(B) Red
  + it is warm
  - it is loud
recommended: A, it is calm
`;

describe('people who answer at the same time', () => {
  // LockWait / happy
  it('should show every answer on the page when several people answer at the same time', async () => {
    const ids = Array.from({ length: 20 }, (_, i) => `Q${i + 1}`), file = join(TMP, 'q.md');
    writeFileSync(file, `brief: The colours of a page.\n\n${ids.map(question).join('\n')}`);
    const all = await Promise.all(ids.map(id => command('answers', file, '--line', `${id} A: from ${id}`)));
    assert.deepEqual(all.map(r => [r.code, r.out.errors, r.out.saved]), ids.map(id => [0, undefined, [{ id, pick: 'A', note: `from ${id}` }]]));
    const left = readFileSync(all[0].out.page, 'utf8'); // the last command to end wrote it: no answer that came in meanwhile is missing
    assert.deepEqual(ids.filter(id => !left.includes(`from ${id}<`)), []);
    const page = await command('page', file);
    assert.deepEqual([page.code, page.out.answered, page.out.open], [0, ids, []]);
    const html = readFileSync(page.out.page, 'utf8');
    for (const id of ids) assert.ok(html.includes(`data-done="${id}"`) && html.includes(`from ${id}<`), `${id} is on the page`);
  });
});
