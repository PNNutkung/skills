// Unit: which test files a preset command names, and the tagged titles per DoD id (ADR 0024).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tagMap, tagTitles, testFiles } from './tagmap.mjs';

const TRACKED = ['a.test.mjs', 'src/b.spec.ts', 'tests/test_c.py', 'tests/d/test_e.py', 'README.md', 'tool.mjs', 'pkg/x_test.go'];
const ids = ['AC1', 'AC2'];
const titlesOf = r => Object.fromEntries([...r.titles].map(([k, v]) => [k, [...v].sort()]));

describe('test files a preset command names', () => {
  // Files / happy
  it('should take the test files the command names when it names some', () => {
    assert.deepEqual(testFiles('node --test a.test.mjs', TRACKED), { files: ['a.test.mjs'], named: true });
    assert.deepEqual(testFiles('pytest -v tests/test_c.py::test_should_x_when_y', TRACKED), { files: ['tests/test_c.py'], named: true });
    assert.deepEqual(testFiles('cd . && npx vitest run src/b.spec.ts', TRACKED), { files: ['src/b.spec.ts'], named: true });
  });

  // Files / happy
  it('should take every tracked test file when the command names no file', () => {
    assert.deepEqual(testFiles('npm test', TRACKED), { files: ['a.test.mjs', 'src/b.spec.ts', 'tests/test_c.py', 'tests/d/test_e.py'], named: false });
    assert.deepEqual(testFiles('node --test', TRACKED).named, false);
  });

  // Files / edge
  it('should take the tracked test files under a folder when the command names a folder', () => {
    assert.deepEqual(testFiles('pytest -v tests', TRACKED), { files: ['tests/test_c.py', 'tests/d/test_e.py'], named: true });
    assert.deepEqual(testFiles('pytest -v tests/d/', TRACKED), { files: ['tests/d/test_e.py'], named: true });
  });

  // Files / fail
  it('should keep a named test file that git does not track when the command names it', () => {
    assert.deepEqual(testFiles('node --test gone.test.mjs', TRACKED), { files: ['gone.test.mjs'], named: true });
    assert.deepEqual(testFiles('pytest -v README.md', TRACKED), { files: ['README.md'], named: true });
  });

  // Files / edge
  it('should not take an option as a file when its value names a test file', () => {
    assert.deepEqual(testFiles('pytest -v --ignore=tests/test_c.py', TRACKED).named, false);
    assert.deepEqual(testFiles('node --test --test-name-pattern=a.test.mjs', TRACKED).named, false);
  });

  // Files / edge
  it('should not take a glob as a named file when the command passes one', () => {
    assert.deepEqual(testFiles(`node --test 'src/**/*.spec.ts'`, TRACKED).named, false);
    assert.deepEqual(testFiles('pytest -v tests/test_?.py', TRACKED).named, false);
  });

  // Files / edge
  it('should not take the folder after cd as a named folder when the command changes folder', () => {
    assert.deepEqual(testFiles('cd tests && pytest -v', TRACKED).named, false);
    assert.deepEqual(testFiles('tests/test_c.py && cd tests', TRACKED), { files: ['tests/test_c.py'], named: true });
  });

  // Files / happy
  it('should take only the changed test files when the command names none and the branch changes are known', () => {
    assert.deepEqual(testFiles('npm test', TRACKED, { changed: ['tests/test_c.py', 'README.md', 'new.test.mjs'] }), { files: ['tests/test_c.py', 'new.test.mjs'], named: false });
    assert.deepEqual(testFiles('npm test', TRACKED, { changed: [] }), { files: [], named: false });
    assert.deepEqual(testFiles('node --test a.test.mjs', TRACKED, { changed: [] }), { files: ['a.test.mjs'], named: true });
  });

  // Files / edge
  it('should strip quotes and a leading ./ when the command quotes a path', () => {
    assert.deepEqual(testFiles(`node --test "./a.test.mjs" 'src/b.spec.ts'`, TRACKED).files, ['a.test.mjs', 'src/b.spec.ts']);
  });
});

describe('tagged titles per DoD id', () => {
  const read = files => f => (f in files ? files[f] : null);

  // Tag / happy
  it('should map each tagged test title to its id when the files carry tags', () => {
    const r = tagTitles(['a.test.mjs', 'tests/test_c.py'], read({
      'a.test.mjs': "describe('flow', () => {\n  // AC1 / happy\n  it('should x when y', () => {});\n  // AC2 / fail\n  it('should z when w', () => {});\n});\n",
      'tests/test_c.py': '# AC1 / edge\ndef test_should_a_when_b():\n    pass\n',
    }), ids);
    assert.deepEqual(titlesOf(r), { AC1: ['should x when y', 'test_should_a_when_b'], AC2: ['should z when w'] });
    assert.deepEqual(r.warnings, []);
  });

  // NoTag / happy
  it('should map nothing when no test has a tag', () => {
    const r = tagTitles(['a.test.mjs'], read({ 'a.test.mjs': "it('should x when y (AC1)', () => {});\n" }), ids);
    assert.deepEqual(titlesOf(r), {});
  });

  // Kind / happy
  it('should credit the id for any kind when the tag kind is happy, fail or edge', () => {
    const r = tagTitles(['a.test.mjs'], read({ 'a.test.mjs': "// AC1 / edge\nit('should e when f', () => {});\n// AC1 / fail\nit('should g when h', () => {});\n" }), ids);
    assert.deepEqual(titlesOf(r), { AC1: ['should e when f', 'should g when h'] });
  });

  // Bad / fail
  it('should list a bad tag as a warning with its file and line and credit nothing when a tag is wrong', () => {
    const r = tagTitles(['a.test.mjs'], read({ 'a.test.mjs': "// AC9 / happy\nit('should x when y', () => {});\n// AC1 / weird\nit('should z when w', () => {});\n// AC2 / happy\n" }), ids);
    assert.deepEqual(titlesOf(r), {});
    assert.deepEqual(r.warnings, [
      { file: 'a.test.mjs', line: 1, why: 'unknown DoD id' },
      { file: 'a.test.mjs', line: 3, why: 'kind must be happy, fail or edge' },
      { file: 'a.test.mjs', line: 5, why: 'no test line under it' },
    ]);
  });

  // Path / fail
  it('should warn with the path and go on when a named file cannot be read', () => {
    const r = tagTitles(['gone.test.mjs', 'a.test.mjs'], read({ 'a.test.mjs': "// AC1 / happy\nit('should x when y', () => {});\n" }), ids, { named: true });
    assert.deepEqual(titlesOf(r), { AC1: ['should x when y'] });
    assert.deepEqual(r.warnings, [{ file: 'gone.test.mjs', why: 'cannot read gone.test.mjs' }]);
  });

  // Path / edge
  it('should warn with the path when a named file is not a js or py test file', () => {
    const r = tagTitles(['notes.txt'], read({ 'notes.txt': '// AC1 / happy\n' }), ids, { named: true });
    assert.deepEqual(r.warnings, [{ file: 'notes.txt', why: 'not a js or py test file: notes.txt' }]);
  });

  // Path / fail
  it('should warn about an unreadable file when the caller does not say whether it was named', () => {
    assert.deepEqual(tagTitles(['gone.test.mjs'], read({}), ids).warnings, [{ file: 'gone.test.mjs', why: 'cannot read gone.test.mjs' }]);
  });

  // Path / edge
  it('should warn about nothing unread when no file was named and a tracked file is gone', () => {
    const r = tagTitles(['gone.test.mjs'], read({}), ids, { named: false });
    assert.deepEqual(r.warnings, []);
  });

  // Whole / edge
  it('should give no tag credit when the tagged title is a template with ${}', () => {
    const r = tagTitles(['a.test.mjs'], read({ 'a.test.mjs': '// AC1 / happy\nit(`should x when ${y}`, () => {});\n' }), ids);
    assert.deepEqual(titlesOf(r), {});
  });
});

describe('tag map of a real git checkout', () => {
  // Files / happy
  it('should read the tags of every test file git knows when the command names none and there is no base branch', () => {
    const repo = mkdtempSync(join(tmpdir(), 'tagmap-'));
    try {
      writeFileSync(join(repo, 'a.test.mjs'), "describe('flow', () => {\n  // AC1 / happy\n  it('should x when y', () => {});\n});\n");
      writeFileSync(join(repo, 'untracked.test.mjs'), "// AC2 / happy\nit('should z when w', () => {});\n");
      execFileSync('git', ['init', '-q'], { cwd: repo });
      execFileSync('git', ['add', 'a.test.mjs'], { cwd: repo });
      const r = tagMap({ run: 'node --test', repo, ids });
      assert.deepEqual(titlesOf(r), { AC1: ['should x when y'], AC2: ['should z when w'] });
      assert.deepEqual(r.warnings, []);
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test untracked.test.mjs', repo, ids })), { AC2: ['should z when w'] });
    } finally { rmSync(repo, { recursive: true, force: true }); }
  });

  // Path / edge
  it('should read only named files and warn about none when the folder is not a git repo', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tagmap-nogit-'));
    try {
      writeFileSync(join(dir, 'b.test.mjs'), "// AC1 / fail\nit('should b when c', () => {});\n");
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test b.test.mjs', repo: dir, ids })), { AC1: ['should b when c'] });
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test', repo: dir, ids })), {});
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

describe('tag map of a branch', () => {
  const sh = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: 'ignore' });
  const commit = (cwd, m) => sh(cwd, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', m);

  // Files / fail
  it('should not credit an old test of another feature when the command names no file and the id is reused', () => {
    const repo = mkdtempSync(join(tmpdir(), 'tagmap-branch-'));
    try {
      sh(repo, 'init', '-q', '-b', 'main');
      writeFileSync(join(repo, 'old.test.mjs'), "// AC1 / happy\nit('should old when merged', () => {});\n// Zz9 / happy\nit('should unknown when old', () => {});\n");
      sh(repo, 'add', '.'); commit(repo, 'old');
      sh(repo, 'checkout', '-q', '-b', 'work');
      writeFileSync(join(repo, 'new.test.mjs'), "// AC2 / happy\nit('should new when added', () => {});\n");
      sh(repo, 'add', '.'); commit(repo, 'new');
      writeFileSync(join(repo, 'wip.test.mjs'), "// AC1 / edge\nit('should wip when untracked', () => {});\n");
      const r = tagMap({ run: 'npm test', repo, ids });
      assert.deepEqual(titlesOf(r), { AC1: ['should wip when untracked'], AC2: ['should new when added'] });
      assert.deepEqual(r.warnings, []);
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test old.test.mjs', repo, ids })), { AC1: ['should old when merged'] });
    } finally { rmSync(repo, { recursive: true, force: true }); }
  });

  // Files / edge
  it('should take an untracked test file when the command names its folder', () => {
    const repo = mkdtempSync(join(tmpdir(), 'tagmap-untracked-'));
    try {
      sh(repo, 'init', '-q', '-b', 'main');
      writeFileSync(join(repo, 'README.md'), 'x\n');
      sh(repo, 'add', '.'); commit(repo, 'init');
      execFileSync('mkdir', ['t'], { cwd: repo });
      writeFileSync(join(repo, 't', 'a.test.mjs'), "// AC1 / happy\nit('should a when b', () => {});\n");
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test t/', repo, ids })), { AC1: ['should a when b'] });
    } finally { rmSync(repo, { recursive: true, force: true }); }
  });

  // Files / edge
  it('should read each file once when the same cache serves two commands', () => {
    const repo = mkdtempSync(join(tmpdir(), 'tagmap-cache-'));
    try {
      writeFileSync(join(repo, 'a.test.mjs'), "// AC1 / happy\nit('should a when b', () => {});\n");
      const cache = new Map();
      tagMap({ run: 'node --test a.test.mjs', repo, ids, cache });
      writeFileSync(join(repo, 'a.test.mjs'), "// AC2 / happy\nit('should c when d', () => {});\n");
      assert.deepEqual(titlesOf(tagMap({ run: 'node --test --x a.test.mjs', repo, ids, cache })), { AC1: ['should a when b'] });
    } finally { rmSync(repo, { recursive: true, force: true }); }
  });
});
