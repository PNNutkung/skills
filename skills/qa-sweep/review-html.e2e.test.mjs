// E2E: findings.mjs writes report.html next to report.md (ADR 0025); QA_REVIEW_HTML_ENABLED=false writes no page and adds no field;
// a bad value stops the command with exit 2. flags: defaults (the page flag is the one under test).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'findings.mjs');

function sweep(extra = {}) {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'qa-html-')));
  const repo = join(tmp, 'repo'), run = join(tmp, 'run');
  mkdirSync(repo); mkdirSync(run, { mode: 0o700 }); // findings.mjs refuses a run dir others can write (WSL umask 000)
  writeFileSync(join(repo, 'a.py'), 'x = 1\n');
  execFileSync('git', ['-C', repo, 'init', '-q']);
  execFileSync('git', ['-C', repo, 'add', '.']);
  execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'base']);
  writeFileSync(join(tmp, 'findings.json'), JSON.stringify({ findings: [], unconfirmed: [{ question: 'Q1 <b>refund</b> over 30 days?', behavior: 'refused' }] }));
  const env = { ...process.env, TMPDIR: tmp, ...extra };
  if (!('QA_REVIEW_HTML_ENABLED' in extra)) delete env.QA_REVIEW_HTML_ENABLED;
  const r = spawnSync(process.execPath, [CLI, '--run', run, '--repo', repo, '--head', 'HEAD', '--findings', join(tmp, 'findings.json')], { env, encoding: 'utf8' });
  return { run, code: r.status, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
}

describe('qa-sweep review page', () => {
  // Pages / happy
  it('should write report.html next to report.md and print its path when the sweep report is written', () => {
    const r = sweep();
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, join(r.run, 'report.html'));
    const html = readFileSync(r.json.page, 'utf8');
    assert.ok(html.includes('<h1 id="qa-sweep-report">QA sweep report</h1>'));
    // Escape / happy
    assert.ok(!html.includes('<b>refund'), 'the question text is shown, never run as markup');
  });

  // Flags / fail
  it('should write no page and add no field when QA_REVIEW_HTML_ENABLED is false', () => {
    const r = sweep({ QA_REVIEW_HTML_ENABLED: 'false' });
    assert.equal(r.code, 0, r.err);
    assert.equal(r.json.page, undefined);
    assert.deepEqual(readdirSync(r.run), ['report.md']);
  });

  // Flags / edge
  it('should stop with exit 2 when QA_REVIEW_HTML_ENABLED has a bad value', () => {
    const r = sweep({ QA_REVIEW_HTML_ENABLED: 'on' });
    assert.equal(r.code, 2);
    assert.match(r.err, /QA_REVIEW_HTML_ENABLED=on is not valid/);
  });
});
