// NoLib (ADR 0031): no tracked file names the old renderer path, except the records of past decisions and runs.
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findLibRefs } from './no-lib-review-page.mjs';

const CLI = join(dirname(fileURLToPath(import.meta.url)), 'no-lib-review-page.mjs');
const OLD = ['lib', 'review-page'].join('/'); // built, so this file does not name the old path itself

function repo(files) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'nolib-')));
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, f)), { recursive: true });
    writeFileSync(join(root, f), text);
  }
  execFileSync('git', ['-C', root, 'init', '-q']);
  execFileSync('git', ['-C', root, 'add', '.']);
  return root;
}
const run = (...args) => {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  return { code: r.status, err: r.stderr, json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
};

describe('no-lib-review-page', () => {
  // NoLib / happy
  it('should pass when no tracked file names the old renderer path', () => {
    const root = repo({ 'skills/a/a.mjs': "import('../review-page/page.mjs');\n" });
    assert.deepEqual(run('--root', root), { code: 0, err: '', json: { ok: true, hits: [] } });
  });

  // NoLib / fail
  it('should fail with each file and line when a tracked file names the old renderer path', () => {
    const root = repo({ 'skills/a/a.mjs': `// one\nimport('../../${OLD}/page.mjs');\n`, 'README.md': `see ${OLD}\n` });
    const r = run('--root', root);
    assert.equal(r.code, 1);
    assert.deepEqual(r.json, { ok: false, hits: [{ file: 'README.md', line: 1 }, { file: 'skills/a/a.mjs', line: 2 }] });
    assert.match(r.err, /skills\/a\/a\.mjs:2/);
    assert.match(r.err, /skills\/review-page/);
  });

  // NoLib / edge
  it('should skip docs/adr, docs/verify, the test merge map and untracked files when they name the old path', () => {
    const root = repo({ 'docs/adr/0025-x.md': `${OLD}\n`, 'docs/verify/x.md': `${OLD}\n`, 'rules/checks/test-merges.json': `${OLD}\n`, 'docs/other.md': 'fine\n' });
    writeFileSync(join(root, 'scratch.mjs'), `${OLD}\n`);
    assert.deepEqual(findLibRefs(root), []);
  });

  // NoLib / edge
  it('should not count a longer folder name when it only starts with the old path', () => {
    const root = repo({ 'a.md': `${OLD}s and ${OLD}-x and x${OLD}\n` });
    assert.deepEqual(findLibRefs(root), []);
  });

  // NoLib / fail
  it('should exit 2 when an argument is unknown', () => {
    const r = run('--nope');
    assert.equal(r.code, 2);
    assert.match(r.err, /usage/);
  });

  // NoLib / edge
  it('should allow only line 2 of page.tw.css when the build input names the old path', () => {
    const root = repo({ 'skills/review-page/page.tw.css': `/* a\n   ${OLD}\n   ${OLD} */\n` });
    assert.deepEqual(findLibRefs(root), [{ file: 'skills/review-page/page.tw.css', line: 3 }]);
  });

  // NoLib / fail
  it('should exit 2 when --root has no value', () => {
    const r = run('--root');
    assert.equal(r.code, 2);
    assert.match(r.err, /usage/);
  });

  // NoLib / happy
  it('should check this repo and pass when it runs with no arguments', () => {
    assert.deepEqual(run(), { code: 0, err: '', json: { ok: true, hits: [] } });
  });
});
