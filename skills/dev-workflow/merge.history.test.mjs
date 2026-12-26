// Integration: handMade on real git repos (ADR 0044, condition 6 of merge-check): the product files a person or an agent changed by hand in a merge or a
// rebase after the approval. Fixed dates: `since` is the time of the approval, a step is BEFORE or AFTER it.
// Run: node --test skills/dev-workflow/merge.history.test.mjs
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { handMade } from './merge.mjs';
import { historyRepo, tempDir } from './fixtures/merge.mjs';

const SINCE = '2026-01-10T00:00:00.000Z', BEFORE = '2026-01-05T00:00:00Z', MAIN = '2026-01-12T00:00:00Z', AFTER = '2026-01-15T00:00:00Z';
const text = (at, line) => Array.from({ length: 12 }, (_, i) => (i === at ? line : `line ${i}`)).join('\n') + '\n';
const BASE = { 'src/a.js': text(), 'src/quiet.js': 'q\n', 'docs/n.md': text(), 'test/a.test.js': text() };
const NOTHING = { files: [], unread: null };

/** feat/x has a commit from before the approval; use(r) makes the rest */
function withRepo(use, first = { 'src/own.js': 'own\n' }) {
  const r = historyRepo(BASE);
  try { r.commit(first, BEFORE); use(r); } finally { r.done(); }
}
const hand = r => handMade(r.repo, 'main', SINCE);

describe('merges of main', () => {
  // MainMoved / happy
  test('should name no file when main merged in with no conflict', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(2, 'theirs') }, MAIN);
    r.merge('main', {}, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }));

  // MainMoved / happy
  test('should name no file when git joined two edits of one file by itself', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(10, 'theirs') }, MAIN);
    r.merge('main', {}, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'src/a.js': text(1, 'ours') }));

  // MainMoved / fail
  test('should name the file when a conflict in product code was closed by hand', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.merge('main', { 'src/a.js': text(5, 'by hand') }, AFTER);
    assert.deepEqual(hand(r), { files: ['src/a.js'], unread: null });
  }, { 'src/a.js': text(5, 'ours') }));

  // MainMoved / fail
  test('should name the file when a conflict was closed by keeping one side whole', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.merge('main', { 'src/a.js': text(5, 'ours') }, AFTER);
    assert.deepEqual(hand(r), { files: ['src/a.js'], unread: null });
  }, { 'src/a.js': text(5, 'ours') }));

  // MainMoved / fail
  test('should name the file when an edit was slipped into a merge with no conflict', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(2, 'theirs') }, MAIN);
    r.merge('main', { 'src/quiet.js': 'changed in the merge\n' }, AFTER);
    assert.deepEqual(hand(r), { files: ['src/quiet.js'], unread: null });
  }));

  // MainMoved / edge
  test('should name no file when the conflict was only in docs and tests', () => withRepo(r => {
    r.onMain({ 'docs/n.md': text(5, 'theirs'), 'test/a.test.js': text(5, 'theirs') }, MAIN);
    r.merge('main', { 'docs/n.md': text(5, 'by hand'), 'test/a.test.js': text(5, 'by hand') }, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'docs/n.md': text(5, 'ours'), 'test/a.test.js': text(5, 'ours') }));

  // MainMoved / edge
  test('should name no file when the merge with the conflict is older than the approval', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, BEFORE);
    r.merge('main', { 'src/a.js': text(5, 'by hand') }, BEFORE);
    r.onMain({ 'src/quiet.js': 'q2\n' }, MAIN);
    r.merge('main', {}, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'src/a.js': text(5, 'ours') }));

  // MainMoved / edge
  test('should name no file when the branch got only its own commits after the approval', () => withRepo(r => {
    r.commit({ 'src/a.js': text(3, 'the work itself') }, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }));
});

describe('rebases on main', () => {
  // MainMoved / happy
  test('should name no file when the branch was rebased with no conflict', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(10, 'theirs') }, MAIN);
    r.rebase('main', null, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'src/a.js': text(1, 'ours') }));

  // MainMoved / fail
  test('should name the file when a rebase had a conflict in product code', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.rebase('main', { 'src/a.js': text(5, 'by hand') }, AFTER);
    assert.deepEqual(hand(r), { files: ['src/a.js'], unread: null });
  }, { 'src/a.js': text(5, 'ours') }));

  // MainMoved / edge
  test('should name no file when a rebase had a conflict only in docs', () => withRepo(r => {
    r.onMain({ 'docs/n.md': text(5, 'theirs') }, MAIN);
    r.rebase('main', { 'docs/n.md': text(5, 'by hand') }, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'docs/n.md': text(5, 'ours') }));

  // MainMoved / edge
  test('should name no file when the rebase with the conflict is older than the approval', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, BEFORE);
    r.rebase('main', { 'src/a.js': text(5, 'by hand') }, BEFORE);
    r.commit({ 'src/own.js': 'more\n' }, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'src/a.js': text(5, 'ours') }));
});

describe('a merge that is no longer in the history', () => {
  const conflict = { 'src/a.js': text(5, 'ours') };
  const mergeByHand = r => { r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN); r.merge('main', { 'src/a.js': text(5, 'by hand') }, AFTER); };

  // MainMoved / fail
  test('should name the file when the branch was squashed after the merge with the conflict', () => withRepo(r => {
    mergeByHand(r);
    r.git(AFTER, 'reset', '-q', '--soft', 'main');
    r.commit({}, AFTER);
    assert.deepEqual(hand(r), { files: ['src/a.js'], unread: null });
  }, conflict));

  // MainMoved / fail
  test('should name the file when a rebase dropped the merge with the conflict', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.merge('main', { 'src/a.js': text(5, 'theirs'), 'src/quiet.js': 'in the merge\n' }, AFTER);
    r.git(AFTER, 'reset', '-q', '--hard', 'main');
    r.commit({ 'src/quiet.js': 'in the merge\n' }, AFTER);
    assert.deepEqual(hand(r), { files: ['src/a.js', 'src/quiet.js'], unread: null });
  }, conflict));

  // MainMoved / edge
  test('should name no file when the merge that a squash took away had no conflict', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(10, 'theirs') }, MAIN);
    r.merge('main', {}, AFTER);
    r.git(AFTER, 'reset', '-q', '--soft', 'main');
    r.commit({}, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, { 'src/a.js': text(1, 'ours') }));

  // MainMoved / edge
  test('should name no file when the dropped merge with the conflict is older than the approval', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, BEFORE);
    r.merge('main', { 'src/a.js': text(5, 'by hand') }, BEFORE);
    r.git(AFTER, 'reset', '-q', '--soft', 'main');
    r.commit({}, AFTER);
    assert.deepEqual(hand(r), NOTHING);
  }, conflict));

  // MainMoved / edge
  test('should read the history when git shows signatures by default', () => withRepo(r => {
    r.git(AFTER, 'config', 'log.showSignature', 'true');
    mergeByHand(r);
    assert.deepEqual(hand(r), { files: ['src/a.js'], unread: null });
  }, conflict));
});

describe('a change in the second of the approval', () => {
  const ours = { 'src/a.js': text(5, 'ours') }, theirs = { 'src/a.js': text(5, 'theirs') }, byHand = { 'src/a.js': text(5, 'by hand') };
  // MainMoved / edge
  for (const how of ['merge', 'rebase']) {
    test(`should name no file when the ${how} with the conflict has the time of the approval`, () => withRepo(r => {
      r.onMain(theirs, BEFORE);
      r[how]('main', byHand, SINCE);
      r.commit({ 'src/own.js': 'more\n' }, AFTER);
      assert.deepEqual(hand(r), NOTHING);
    }, ours));
  }
});

describe('a branch that is younger than the approval', () => {
  // MainMoved / edge
  test('should judge every merge when the branch started from main after the approval', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.merge('main', { 'src/a.js': text(5, 'by hand') }, AFTER);
    assert.deepEqual(handMade(r.repo, 'main', '2025-12-01T00:00:00.000Z'), { files: ['src/a.js'], unread: null });
  }, { 'src/a.js': text(5, 'ours') }));
});

describe('a history that cannot be read', () => {
  const unread = got => { assert.equal(typeof got.unread, 'string', JSON.stringify(got)); assert.notEqual(got.unread.trim(), ''); };

  // allow: Kill MainMoved
  // MainMoved / fail
  test('should say that it cannot read when the default branch is not there', () => withRepo(r => unread(handMade(r.repo, 'origin/none', SINCE))));

  // allow: Kill MainMoved
  // MainMoved / fail
  test('should say that it cannot read when the folder is no git repo', () => {
    const dir = tempDir('dw-nogit-');
    try { mkdirSync(join(dir, 'x')); unread(handMade(join(dir, 'x'), 'main', SINCE)); } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  // MainMoved / edge
  test('should say that the reflog is too young when it starts after the approval', () => withRepo(r => {
    rmSync(join(r.repo, '.git', 'logs'), { recursive: true, force: true });
    r.commit({ 'src/own.js': 'more\n' }, AFTER);
    assert.match(hand(r).unread, /starts after the approval/);
  }));

  // MainMoved / edge
  // a fresh clone after a rebase has no trace of the commits from before it: this must ask, never pass
  test('should say that it cannot read when the branch was rebased and the reflog is gone', () => withRepo(r => {
    r.onMain({ 'src/a.js': text(5, 'theirs') }, MAIN);
    r.rebase('main', { 'src/a.js': text(5, 'by hand') }, AFTER);
    rmSync(join(r.repo, '.git', 'logs'), { recursive: true, force: true });
    unread(hand(r));
  }, { 'src/a.js': text(5, 'ours') }));
});
