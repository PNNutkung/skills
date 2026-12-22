// NoLib (ADR 0031): no tracked file names the old renderer path, except the records of past decisions and runs.
// flags: none.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findLibRefs, main, startedAsScript } from './no-lib-review-page.mjs';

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
    assert.deepEqual(main(['--root', root]), { code: 0, out: { ok: true, hits: [] }, errors: [] });
  });

  // NoLib / fail
  it('should fail with each file and line when a tracked file names the old renderer path', () => {
    const root = repo({ 'skills/a/a.mjs': `// one\nimport('../../${OLD}/page.mjs');\n`, 'README.md': `see ${OLD}\n` });
    const r = main(['--root', root]);
    assert.equal(r.code, 1);
    assert.deepEqual(r.out, { ok: false, hits: [{ file: 'README.md', line: 1 }, { file: 'skills/a/a.mjs', line: 2 }] });
    assert.deepEqual(r.errors, [
      `README.md:1 names ${OLD}: point it to skills/review-page (ADR 0031)`,
      `skills/a/a.mjs:2 names ${OLD}: point it to skills/review-page (ADR 0031)`,
    ]);
  });

  // NoLib / edge
  it('should skip docs/adr, docs/verify, the test merge map and untracked files when they name the old path', () => {
    const root = repo({ 'docs/adr/0025-x.md': `${OLD}\n`, 'docs/verify/x.md': `${OLD}\n`, 'rules/checks/test-merges.json': `${OLD}\n`, 'docs/other.md': `${OLD}\n` });
    writeFileSync(join(root, 'scratch.mjs'), `${OLD}\n`);
    assert.deepEqual(findLibRefs(root), [{ file: 'docs/other.md', line: 1 }]);
  });

  // NoLib / edge
  it('should not count a longer folder name when it only starts with the old path', () => {
    const root = repo({ 'a.md': `${OLD}s and ${OLD}-x and x${OLD}\n` });
    assert.deepEqual(findLibRefs(root), []);
  });

  // NoLib / edge
  it('should allow only line 2 of page.tw.css when the build input names the old path', () => {
    const root = repo({ 'skills/review-page/page.tw.css': `/* a\n   ${OLD}\n   ${OLD} */\n`, 'skills/review-page/other.css': `/* a\n   ${OLD} */\n` });
    assert.deepEqual(findLibRefs(root), [{ file: 'skills/review-page/other.css', line: 2 }, { file: 'skills/review-page/page.tw.css', line: 3 }]);
  });

  // NoLib / fail
  it('should give exit 2 and the usage when an argument is unknown or --root has no value', () => {
    for (const argv of [['--nope'], ['--root'], ['--root', '/x', '--nope']]) {
      const r = main(argv);
      assert.equal(r.code, 2, argv.join(' '));
      assert.equal(r.out, null);
      assert.match(r.errors[0], /^usage: no-lib-review-page\.mjs \[--root <repo>\] \(bad argument --/);
    }
  });

  // NoLib / happy
  // allow: Blank NoLib
  it('should print the JSON line and exit 1 when it runs as a script on a repo with a hit', () => {
    const root = repo({ 'a.md': `${OLD}\n` });
    const r = run('--root', root);
    assert.equal(r.code, 1);
    assert.deepEqual(r.json, { ok: false, hits: [{ file: 'a.md', line: 1 }] });
    assert.match(r.err, /^a\.md:1 names /);
  });

  // NoLib / edge
  it('should skip a tracked file when it is gone from the disk', () => {
    const root = repo({ 'gone.md': `${OLD}\n`, 'kept.md': `${OLD}\n` });
    rmSync(join(root, 'gone.md'));
    assert.deepEqual(findLibRefs(root), [{ file: 'kept.md', line: 1 }]);
  });

  // NoLib / edge
  it('should say it started as a script only when the path is this file', () => {
    assert.equal(startedAsScript(CLI), true);
    assert.equal(startedAsScript(join(tmpdir(), 'no-such-file.mjs')), false);
    assert.equal(startedAsScript(undefined), false);
  });
});
