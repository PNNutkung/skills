// Unit tests for select.mjs (ADR 0028 Interface, DoD Scope and Lang): the added or edited test files with their changed lines, and the changed source
// files with theirs, from `git diff <base>...HEAD` plus the work tree. Each test builds a throwaway git repo under os.tmpdir().
//   node --test skills/test-quality/select.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { baseTexts, changedLines, deletionPoints, editedLines, isSourceFile, isTestFile, langOf, selectChanges } from './select.mjs';
import { join } from 'node:path';
import { makeRepo } from './fixtures/gitrepo.mjs';

const repos = [];
const repo = files => { const r = makeRepo(files); repos.push(r); return r; };
after(() => repos.forEach(r => r.cleanup()));
const lines = set => [...set].sort((a, b) => a - b);

describe('file kinds', () => {
  // Lang / happy
  it('should give the parser lang of each JS family and Python file when the extension is known', () => {
    assert.deepEqual(['a.js', 'a.mjs', 'a.cjs', 'a.jsx', 'a.ts', 'a.tsx', 'a.mts', 'a.cts', 'a.py', 'A.PY'].map(langOf), ['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'mts', 'cts', 'py', 'py']);
  });

  // Lang / edge
  it('should give null when the file is in another language or has no extension', () => {
    assert.deepEqual(['a_test.go', 'a.rb', 'Makefile', 'a.d', 'a.json'].map(langOf), [null, null, null, null, null]);
  });

  // Scope / happy
  it('should call a file a test when it matches the mutation skill test pattern', () => {
    const yes = ['test/a.mjs', 'tests/x.py', '__tests__/a.js', 'spec/a.js', 'e2e/a.ts', 'cypress/a.js', 'playwright/a.ts', 'test_a.py', 'conftest.py', 'a_test.go', 'a.test.mjs', 'a.spec.ts', 'pkg/test_b.py'];
    assert.deepEqual(yes.filter(p => !isTestFile(p)), []);
  });

  // Scope / fail
  it('should not call a file a test when it is a doc, a source or a test-like name inside a word', () => {
    const no = ['src/a.mjs', 'testing/a.js', 'src/contest.py', 'tests/data.json', 'docs/test.md', 'a.testx', 'latest.js'];
    assert.deepEqual(no.filter(p => isTestFile(p)), []);
  });

  // Scope / edge
  it('should call a file a source only when it is no test, doc, fixture or config file', () => {
    assert.deepEqual(['src/a.mjs', 'lib/b.py', 'test/a.mjs', 'README.md', 'x/fixtures/h.mjs', 'vite.config.js', 'tests/data.json'].map(isSourceFile), [true, true, false, false, false, false, false]);
  });
});

describe('diff lines', () => {
  // Scope / happy
  it('should list the new-side lines of each hunk when git prints a -U0 diff', () => {
    const diff = ['diff --git a/a.js b/a.js', '--- a/a.js', '+++ b/a.js', '@@ -1,0 +2,2 @@', '+x', '+y', '@@ -9 +11 @@', '-a', '+b', 'diff --git a/c.js b/c.js', '--- a/c.js', '+++ /dev/null', '@@ -1 +0,0 @@', '-z'].join('\n');
    const got = changedLines(diff);
    assert.deepEqual([...got.keys()], ['a.js']);
    assert.deepEqual(lines(got.get('a.js')), [2, 3, 11]);
  });

  // Scope / edge
  it('should give no lines when a hunk only deletes', () => {
    const got = changedLines(['+++ b/a.js', '@@ -3,2 +2,0 @@', '-x', '-y'].join('\n'));
    assert.equal(got.has('a.js'), false);
  });

  // Scope / edge
  it('should give the new-side line before each delete-only hunk when git prints a -U0 diff', () => {
    const diff = ['+++ b/a.js', '@@ -3,2 +2,0 @@', '-x', '-y', '@@ -9 +7 @@', '-a', '+b', '@@ -1 +0,0 @@', '-top', '+++ /dev/null', '@@ -1 +0,0 @@', '-z'].join('\n');
    const got = deletionPoints(diff);
    assert.deepEqual([...got.keys()], ['a.js']);
    assert.deepEqual(lines(got.get('a.js')), [0, 2]);
  });
});

describe('the lines of an edited test', () => {
  const tests = [{ start: 3, end: 6 }, { start: 7, end: 9 }];

  // Scope / happy
  it('should count a test as edited when lines were deleted inside it', () => {
    assert.deepEqual(lines(editedLines(new Set([1]), new Set([4]), tests)), [1, 5]);
  });

  // Scope / fail
  it('should leave the tests on both sides untouched when the deleted lines sat between them', () => {
    assert.deepEqual(lines(editedLines(new Set(), new Set([6, 0]), tests)), []);
  });

  // Scope / edge
  it('should count a test as edited when the lines deleted sat right after its first line', () => {
    assert.deepEqual(lines(editedLines(new Set(), new Set([3]), tests)), [4]);
  });

  // Scope / edge
  it('should give the changed lines as they are when nothing was deleted', () => {
    assert.deepEqual(lines(editedLines(new Set([2, 8]), undefined, tests)), [2, 8]);
  });
});

describe('the change set of a branch', () => {
  // Scope / happy
  it('should list the committed, uncommitted and untracked test and source lines when the branch changes them', () => {
    const r = repo({ 'src/a.mjs': 'export const a = 1;\nexport const b = 2;\n', 'test/a.test.mjs': "import { a } from '../src/a.mjs';\n// old\n", 'test/old.test.mjs': '// untouched\n' });
    r.branch('feat');
    r.write({ 'src/a.mjs': 'export const a = 1;\nexport const b = 3;\n' });
    r.commit('edit');
    r.write({ 'test/a.test.mjs': "import { a } from '../src/a.mjs';\n// old\n// new\n", 'test/new_test.py': 'def test_x():\n    pass\n' });
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual(got.tests.map(t => [t.file, t.lang, lines(t.lines)]), [['test/a.test.mjs', 'mjs', [3]], ['test/new_test.py', 'py', [1, 2]]]);
    assert.deepEqual([...got.sources].map(([f, s]) => [f, lines(s)]), [['src/a.mjs', [2]]]);
    assert.deepEqual(got.notChecked, []);
  });

  // Scope / edge
  it('should list a test file with its deletion points when the branch only deletes lines in it', () => {
    const r = repo({ 'test/a.test.mjs': "test('a', () => {\n  const r = f();\n  assert.equal(r, 5);\n});\n" });
    r.branch('feat');
    r.write({ 'test/a.test.mjs': "test('a', () => {\n  const r = f();\n});\n" });
    r.commit('weaken');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual(got.tests.map(t => [t.file, lines(t.lines), lines(t.gaps)]), [['test/a.test.mjs', [], [2]]]);
  });

  // Renames / happy
  it('should leave out a test and a source when the branch only moves them to another folder', () => {
    const r = repo({ 'lib/a.mjs': 'export const a = 1;\nexport const b = 2;\n', 'lib/a.test.mjs': "import { a } from './a.mjs';\n// one\n" });
    r.branch('feat');
    r.git('mv', 'lib', 'pkg');
    r.commit('move');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual([got.tests, [...got.sources]], [[], []]);
  });

  // Renames / edge
  it('should give only the edited lines when the branch moves a test and a source and edits one line in each', () => {
    const r = repo({ 'lib/a.mjs': 'export const a = 1;\nexport const b = 2;\n', 'lib/a.test.mjs': "import { a } from './a.mjs';\n// one\n" });
    r.branch('feat');
    r.git('mv', 'lib', 'pkg');
    r.write({ 'pkg/a.mjs': 'export const a = 1;\nexport const b = 3;\n', 'pkg/a.test.mjs': "import { a } from './a.mjs';\n// two\n" });
    r.commit('move and edit');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual(got.tests.map(t => [t.file, lines(t.lines)]), [['pkg/a.test.mjs', [2]]]);
    assert.deepEqual([...got.sources].map(([f, s]) => [f, lines(s)]), [['pkg/a.mjs', [2]]]);
  });

  // Lang / fail
  it('should name a changed test file in another language as not checked when the branch adds it', () => {
    const r = repo({ 'README.md': 'x\n' });
    r.branch('feat');
    r.write({ 'pkg/a_test.go': 'package a\n', 'test/a.test.rb': 'x\n', 'test/b.test.js': 'test("a", () => {});\n' });
    r.commit('add');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual(got.notChecked, ['pkg/a_test.go', 'test/a.test.rb']);
    assert.deepEqual(got.tests.map(t => t.file), ['test/b.test.js']);
  });

  // Scope / edge
  it('should leave out deleted files, docs and sources in other languages when the branch changes them', () => {
    const r = repo({ 'src/gone.mjs': 'x\n', 'test/gone.test.mjs': 'x\n' });
    r.branch('feat');
    r.git('rm', '-q', 'src/gone.mjs', 'test/gone.test.mjs');
    r.write({ 'docs/a.md': 'x\n', 'src/b.go': 'package b\n' });
    r.commit('rm');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual([got.tests, [...got.sources.keys()], got.notChecked], [[], [], []]);
  });

  // Scope / edge
  it('should leave out an untracked nested repo when the work tree holds one (a git worktree or clone inside the repo)', () => {
    const r = repo({ 'src/a.mjs': 'x\n' });
    r.branch('feat');
    r.write({ 'nested/src/b.mjs': 'y\n', 'test/c.test.mjs': 'z\n' });
    r.git('-C', join(r.dir, 'nested'), 'init', '-q');
    const got = selectChanges({ repo: r.dir, base: 'main' });
    assert.deepEqual([got.tests.map(t => t.file), [...got.sources.keys()], got.notChecked], [['test/c.test.mjs'], [], []]);
  });

  // Scope / fail
  // allow: Kill A31
  it('should throw a usage error when the base ref does not exist', () => {
    const r = repo({ 'a.txt': 'x\n' });
    assert.throws(() => selectChanges({ repo: r.dir, base: 'nope' }), /base nope/);
  });
});

describe('the texts at the merge base', () => {
  // Renames / happy
  it('should give the old text of an edited and of a moved file and leave out a new one when the branch changes them', () => {
    const body = 'a\nb\nc\nd\n';
    const r = repo({ 'test/a.test.mjs': body, 'test/b.test.mjs': `${body}e\nf\n`, 'test/c.test.mjs': 'x\n' });
    r.branch('feat');
    r.git('mv', 'test/b.test.mjs', 'test/moved.test.mjs');
    r.write({ 'test/a.test.mjs': 'a\n', 'test/moved.test.mjs': `${body}e\ng\n`, 'test/new.test.mjs': 'n\n', 'test/c.test.mjs': 'y\n' });
    r.commit('edit');
    const got = baseTexts({ repo: r.dir, base: 'main', files: ['test/a.test.mjs', 'test/moved.test.mjs', 'test/new.test.mjs'] });
    assert.deepEqual([...got], [['test/a.test.mjs', body], ['test/moved.test.mjs', `${body}e\nf\n`]]);
  });
});
