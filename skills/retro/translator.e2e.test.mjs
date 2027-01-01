// E2E, ADR 0053: exit 3 of this CLI names the translator agent and its task.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dirname, 'retro.mjs');

describe('retro report translator', () => {
  // Translator / happy
  // allow: Blank Translator
  it('should name the translator and its task when the retro page waits for the copy', t => {
    const repo = mkdtempSync(join(tmpdir(), 'retro-tr-repo-')), home = mkdtempSync(join(tmpdir(), 'retro-tr-home-'));
    t.after(() => { for (const d of [repo, home]) rmSync(d, { recursive: true, force: true }); });
    const env = { PATH: process.env.PATH, HOME: home, TMPDIR: home, CI: '', CLAUDE_CONFIG_DIR: home, REVIEW_PAGE_LANGUAGE: 'ja',
      GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
    const g = (...a) => execFileSync('git', ['-C', repo, ...a], { env, encoding: 'utf8' });
    g('init', '-q', '-b', 'main');
    writeFileSync(join(repo, 'a.ts'), 'export const a = 1;\n');
    g('add', '.'); g('commit', '-qm', 'init');
    const base = g('rev-parse', 'HEAD').trim();
    g('checkout', '-qb', 'feat');
    writeFileSync(join(repo, 'a.ts'), 'export const a = x as Foo;\n');
    g('add', '.'); g('commit', '-qm', 'feat: cast');
    const node = args => spawnSync(process.execPath, [CLI, ...args], { cwd: repo, env, encoding: 'utf8' });
    const { run } = JSON.parse(node(['collect', '--base', base, '--lang', 'en']).stdout);
    writeFileSync(join(run, 'findings.json'), JSON.stringify([{ id: 'F1', title: 'an as cast', category: 'coding-standards', evidence: [{ kind: 'file', ref: 'a.ts:1', quote: 'x as Foo' }] }]));
    writeFileSync(join(run, 'proposals.json'), JSON.stringify([{ id: 'P1', finding: 'F1', text: 'a standards line', files: ['CODING_STANDARDS.md'] }]));
    const r = node(['check', '--run', run]);
    assert.equal(r.status, 3, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.translator?.agent, 'pnnutkung-skills:page-translator');
    assert.ok(out.translator.prompt.includes(join(run, 'report.json')) && out.translator.prompt.includes(join(run, 'report.ja.json')), out.translator.prompt);
  });
});
