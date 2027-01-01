// E2E, ADR 0053: exit 3 of this CLI names the translator agent and its task.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dirname, 'workflow.mjs');
const BOARD = {
  slug: 'csv', question: 'Q7', concept: 'Export a report as CSV',
  variants: [{ id: 'A', title: 'stream', pros: ['small'], cons: ['new endpoint'] }, { id: 'B', title: 'browser', pros: ['no backend'], cons: ['slow'] }],
  recommended: 'A',
};

describe('dev-workflow board translator', () => {
  // Translator / happy
  // allow: Blank Translator
  it('should name the translator and its task when the board page waits for the copy', t => {
    const base = realpathSync(mkdtempSync(join(tmpdir(), 'dw-tr-')));
    t.after(() => rmSync(base, { recursive: true, force: true }));
    const repo = join(base, 'repo');
    mkdirSync(repo);
    execFileSync('git', ['init', '-q', '-b', 'feat/board'], { cwd: repo });
    const env = { PATH: process.env.PATH, HOME: base, XDG_CACHE_HOME: join(base, 'cache'), REVIEW_PAGE_LANGUAGE: 'ja' };
    const cli = (...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env, encoding: 'utf8' });
    const { run } = JSON.parse(cli('open', '--slug', 'csv').stdout);
    writeFileSync(join(run, 'board.json'), JSON.stringify(BOARD));
    const r = cli('board');
    assert.equal(r.status, 3, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.translator?.agent, 'pnnutkung-skills:page-translator');
    assert.ok(out.translator.prompt.includes(join(run, 'board.json')) && out.translator.prompt.includes(join(run, 'board.ja.json')), out.translator.prompt);
  });
});
