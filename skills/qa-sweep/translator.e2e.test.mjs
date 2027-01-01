// E2E, ADR 0053: exit 3 of this CLI names the translator agent and its task.
// flags: defaults (REVIEW_PAGE_TRANSLATOR_ENABLED is unset); REVIEW_PAGE_LANGUAGE is ja.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = join(import.meta.dirname, 'findings.mjs');

describe('qa-sweep report translator', () => {
  // Translator / happy
  // allow: Blank Translator
  it('should name the translator and its task when the sweep report page waits for the copy', t => {
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'qa-tr-')));
    t.after(() => rmSync(tmp, { recursive: true, force: true }));
    const repo = join(tmp, 'repo'), run = join(tmp, 'run');
    mkdirSync(repo); mkdirSync(run, { mode: 0o700 });
    writeFileSync(join(repo, 'a.py'), 'x = 1\n');
    const git = (...a) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', ...a]);
    git('init', '-q'); git('add', '.'); git('commit', '-qm', 'base');
    writeFileSync(join(tmp, 'findings.json'), JSON.stringify({ findings: [], unconfirmed: [] }));
    const env = { PATH: process.env.PATH, HOME: tmp, TMPDIR: tmp, REVIEW_PAGE_LANGUAGE: 'ja' };
    const r = spawnSync(process.execPath, [CLI, '--run', run, '--repo', repo, '--head', 'HEAD', '--findings', join(tmp, 'findings.json')], { env, encoding: 'utf8' });
    assert.equal(r.status, 3, r.stderr);
    const out = JSON.parse(r.stdout);
    assert.equal(out.translator?.agent, 'pnnutkung-skills:page-translator');
    assert.ok(out.translator.prompt.includes(join(run, 'report.md')) && out.translator.prompt.includes(join(run, 'report.ja.md')), out.translator.prompt);
  });
});
