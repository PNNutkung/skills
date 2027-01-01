// E2E, ADR 0053: exit 3 of this CLI names the translator agent and its task.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dirname, 'report-page.mjs');

describe('zero-trust-review report page translator', () => {
  // Translator / happy
  // allow: Blank Translator
  it('should name the translator and its task when the report page waits for the copy', t => {
    const d = realpathSync(mkdtempSync(join(tmpdir(), 'zt-tr-')));
    t.after(() => rmSync(d, { recursive: true, force: true }));
    writeFileSync(join(d, 'review.md'), '# Review\n');
    const env = { PATH: process.env.PATH, HOME: d, REVIEW_PAGE_LANGUAGE: 'ja' };
    const r = spawnSync(process.execPath, [CLI, join(d, 'review.md')], { env, encoding: 'utf8' });
    assert.equal(r.status, 3, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.translator?.agent, 'pnnutkung-skills:page-translator');
    assert.ok(out.translator.prompt.includes(join(d, 'review.md')) && out.translator.prompt.includes(join(d, 'review.ja.md')), out.translator.prompt);
  });
});
