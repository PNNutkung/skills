// Renames (ADR 0031 A18): the changed lines of a branch follow git renames, so a moved file gives no mutants and a moved file with edits only its edits.
// flags: none.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CALC, git, put, tempDir } from './fixtures/repo.mjs';
import { mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { touchedLines } from './mutants.mjs';

function moved(t, edit) {
  const fx = tempDir(t, 'mutation-renames-');
  mkdirSync(fx.repo);
  git(fx.repo, 'init', '-q');
  put(fx.repo, { 'lib/calc.mjs': CALC, 'src/keep.mjs': 'export const k = 1;\n' });
  git(fx.repo, 'add', '-A');
  git(fx.repo, 'commit', '-qm', 'base');
  const base = git(fx.repo, 'rev-parse', 'HEAD');
  mkdirSync(join(fx.repo, 'skills'));
  renameSync(join(fx.repo, 'lib'), join(fx.repo, 'skills', 'calc'));
  if (edit) put(fx.repo, { 'skills/calc/calc.mjs': CALC.replace('n / 2', 'n / 3') });
  put(fx.repo, { 'src/new.mjs': 'export const a = 1;\nexport const b = 2;\n' });
  git(fx.repo, 'add', '-A');
  git(fx.repo, 'commit', '-qm', 'move');
  return { ...fx, base, head: git(fx.repo, 'rev-parse', 'HEAD') };
}

// Renames / happy
test('should give no lines for a file moved with no change and every line for an added file when the branch moves a folder', t => {
  const fx = moved(t, false);
  const got = touchedLines(fx.repo, fx.base, fx.head, ['skills/calc/calc.mjs', 'src/new.mjs']);
  assert.deepEqual([...got.entries()], [['src/new.mjs', [1, 2]]]);
});

// Renames / edge
test('should give only the edited line of a moved file when the branch moves it and edits one line', t => {
  const fx = moved(t, true);
  const got = touchedLines(fx.repo, fx.base, fx.head, ['skills/calc/calc.mjs']);
  assert.deepEqual([...got.entries()], [['skills/calc/calc.mjs', [6]]]);
});

// Renames / fail
test('should leave out a changed file when it is not in the paths asked for', t => {
  const fx = moved(t, true);
  assert.deepEqual([...touchedLines(fx.repo, fx.base, fx.head, ['src/keep.mjs']).entries()], []);
});
