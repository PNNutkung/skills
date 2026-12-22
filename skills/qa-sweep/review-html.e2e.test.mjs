// E2E: findings.mjs writes report.html next to report.md (ADR 0025); QA_REVIEW_HTML_ENABLED=false writes no page and adds no field;
// a bad value stops the command with exit 2. flags: defaults (the page flag is the one under test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'findings.mjs');

function sweep(extra = {}, { cli = CLI, out, mkdir } = {}) {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'qa-html-')));
  const repo = join(tmp, 'repo'), run = join(tmp, 'run');
  mkdirSync(repo); mkdirSync(run, { mode: 0o700 }); // findings.mjs refuses a run dir others can write (WSL umask 000)
  writeFileSync(join(repo, 'a.py'), 'x = 1\n');
  execFileSync('git', ['-C', repo, 'init', '-q']);
  execFileSync('git', ['-C', repo, 'add', '.']);
  execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'base']);
  if (mkdir) mkdirSync(join(tmp, mkdir), { mode: 0o700 });
  writeFileSync(join(tmp, 'findings.json'), JSON.stringify({ findings: [], unconfirmed: [{ question: 'Q1 <b>refund</b> over 30 days?', behavior: 'refused' }] }));
  const env = { ...process.env, TMPDIR: tmp, REVIEW_PAGE_LANGUAGE: 'en', ...extra }; // English pages unless a test drops (undefined) or sets the language
  if (!('QA_REVIEW_HTML_ENABLED' in extra)) delete env.QA_REVIEW_HTML_ENABLED;
  if (env.REVIEW_PAGE_LANGUAGE === undefined) delete env.REVIEW_PAGE_LANGUAGE;
  const r = spawnSync(process.execPath, [cli, '--run', run, '--repo', repo, '--head', 'HEAD', '--findings', join(tmp, 'findings.json'), ...(out ? ['--out', join(tmp, out)] : [])], { env, encoding: 'utf8' });
  return { tmp, run, code: r.status, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
}

describe('qa-sweep review page', () => {
  // Pages / happy
  it('should write report.html next to report.md and print its path when the sweep report is written', () => {
    const r = sweep();
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, join(r.run, 'report.html'));
    const html = readFileSync(r.json.page, 'utf8');
    assert.ok(html.includes('<h1 id="qa-sweep-report">QA sweep report</h1>'));
    // the question text stays text (Escape)
    assert.ok(!html.includes('<b>refund'), 'the question text is shown, never run as markup');
  });

  // Flags / fail
  it('should write no page and add no field when QA_REVIEW_HTML_ENABLED is false', () => {
    const r = sweep({ QA_REVIEW_HTML_ENABLED: 'false' });
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, undefined);
    assert.deepEqual(readdirSync(r.run), ['report.md']);
  });

  // NoGit / edge
  it('should write the page into the run folder when --out puts the report in a folder below it', () => {
    const r = sweep({}, { out: 'run/sub/elsewhere.md', mkdir: 'run/sub' });
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, join(r.run, 'elsewhere.html'));
    assert.deepEqual(readdirSync(join(r.run, 'sub')), ['elsewhere.md']);
  });

  // Alone / fail
  // allow: Blank Imports
  it('should warn and write no page when the skill is installed without the review-page skill', () => {
    const alone = mkdtempSync(join(tmpdir(), 'qa-alone-'));
    cpSync(join(dirname(CLI), '..'), join(alone, 'skills'), { recursive: true });
    rmSync(join(alone, 'skills', 'review-page'), { recursive: true, force: true }); // the skills CLI copies only the named skill folders
    const r = sweep({}, { cli: join(alone, 'skills', 'qa-sweep', 'findings.mjs') });
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.pageWarning, 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page');
    assert.deepEqual(readdirSync(r.run), ['report.md']);
  });

  // Flags / edge
  it('should stop with exit 2 when QA_REVIEW_HTML_ENABLED has a bad value', () => {
    const r = sweep({ QA_REVIEW_HTML_ENABLED: 'on' });
    assert.equal(r.code, 2);
    assert.match(r.err, /QA_REVIEW_HTML_ENABLED=on is not valid/);
  });

  // AllSkills / happy
  it('should write no page, name report.th.md and exit 3 when REVIEW_PAGE_LANGUAGE is unset and there is no thai copy', () => {
    const r = sweep({ REVIEW_PAGE_LANGUAGE: undefined });
    assert.equal(r.code, 3, r.err);
    assert.deepEqual([r.json.page, r.json.translate], [undefined, join(r.run, 'report.th.md')]);
    assert.ok(existsSync(join(r.run, 'report.md')) && !existsSync(join(r.run, 'report.html')));
    const en = sweep({ REVIEW_PAGE_LANGUAGE: 'en' });
    assert.deepEqual([en.code, en.json.pageWarning], [0, undefined]);
  });

  // BadValue / fail
  it('should stop with exit 2 naming the fix when REVIEW_PAGE_LANGUAGE is not a language code', () => {
    const r = sweep({ REVIEW_PAGE_LANGUAGE: 'Thai' });
    assert.equal(r.code, 2);
    assert.match(r.err, /REVIEW_PAGE_LANGUAGE="Thai" is not valid/);
  });
});
