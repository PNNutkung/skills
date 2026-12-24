// References against the files on disk (ADR 0041 A5).
//   node --test skills/gather-facts/refs.test.mjs
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { REF, TMP, onMain, put } from './fixtures/repos.mjs';
import { fileOf, refProblem, refProblems } from './refs.mjs';

const root = onMain();
put(root, 'crlf.txt', 'one\r\ntwo\r\n');
put(root, 'no-end.txt', 'one\ntwo');
put(TMP, 'outside.js', 'secret\n');
symlinkSync(join(TMP, 'outside.js'), join(root, 'link.js'));
symlinkSync('src/a.js', join(root, 'inside.js'));

// Refs / happy
it('should accept the reference when the line of the file holds the quote', () => {
  for (const [at, quote] of [['src/a.js:1', 'const a ='], ['src/a.js:2', '  function add  '], ['./src/../src/a.js:2', 'function'], ['crlf.txt:2', 'two'], ['no-end.txt:2', 'two'], ['inside.js:1', 'const a = 1']]) assert.equal(refProblem(root, { at, quote }), null, at);
});

// Refs / fail
it('should say what is wrong when the file, the line or the quote does not match', () => {
  for (const [at, quote, want] of [
    ['10:30', 'x', '10:30: there is no file 10'],
    ['src/none.js:1', 'x', 'src/none.js:1: there is no file src/none.js'],
    ['src:1', 'x', 'src:1: there is no file src'],
    ['src/a.js:3', 'x', 'src/a.js:3: src/a.js has only 2 lines'],
    ['no-end.txt:3', 'x', 'no-end.txt:3: no-end.txt has only 2 lines'],
    ['src/a.js:1', 'function add', 'src/a.js:1: the line does not hold the quote (line 2 does)'],
    ['src/a.js:2', 'const a = 1', 'src/a.js:2: the line does not hold the quote (line 1 does)'],
    ['src/a.js:1', 'invented()', 'src/a.js:1: the line does not hold the quote'],
  ]) assert.equal(refProblem(root, { at, quote }), want);
});

// Refs / fail
it('should refuse the quote when it is so short that a guess could match', () => {
  const short = 'the quote is too short to prove that you read the line: quote 8 characters or more, or the whole line';
  assert.equal(refProblem(root, { at: 'src/a.js:1', quote: 'a' }), `src/a.js:1: ${short}`);
  assert.equal(refProblem(root, { at: 'src/a.js:1', quote: 'const a' }), `src/a.js:1: ${short}`);
});

// Refs / edge
it('should refuse the reference when the file belongs to git', () => {
  for (const at of ['.git/HEAD:1', './.git/config:1']) assert.equal(refProblem(root, { at, quote: 'ref: refs/heads/main' }), `${at}: a file of git is not a source`);
  assert.equal(refProblem(root, { at: '.gitignore:1', quote: 'x' }), '.gitignore:1: there is no file .gitignore');
});

// Refs / edge
it('should refuse the reference when the file is outside the repo', () => {
  assert.equal(refProblem(root, { at: '../outside.js:1', quote: 'secret' }), '../outside.js:1: use a path from the root of the repo');
  assert.equal(refProblem(root, { at: `${TMP}/outside.js:1`, quote: 'secret' }), `${TMP}/outside.js:1: use a path from the root of the repo`);
  assert.equal(refProblem(root, { at: 'link.js:1', quote: 'secret' }), 'link.js:1: this file is outside the repo');
});

// Refs / fail
it('should name the field of each wrong reference when a list has some', () => {
  assert.deepEqual(refProblems(root, [{ field: 'code', ...REF }, { field: 'reuse', ...REF, at: '10:30' }]), ['reuse: 10:30: there is no file 10']);
});

// Stale / edge
it('should give the same file when a path is written in 2 ways', () => {
  assert.equal(fileOf('./src//a.js:12'), fileOf('src/a.js:3'));
  assert.equal(fileOf('a:b.js:3'), 'a:b.js');
});
