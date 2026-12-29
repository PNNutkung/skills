// Tests for the ADR touches and the index in a merge that brings in another ADR and moved files (ADR 0050): that ADR and its row stay byte-equal
// to the merged side, and a file that the branch itself moves is still followed. Through adrio.mjs, the pre-commit hook and dod-adr-sync.mjs.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GIT_ENV, README, adrText, cleanUp, copyRepo, index, newRepo, row } from './fixtures/renumber-kit.mjs';
import { installHook, repoFiles, stagedRenames, syncRepo } from './adrio.mjs';

after(cleanUp);
const HERE = dirname(fileURLToPath(import.meta.url));
const DOD_MJS = join(HERE, 'dod.mjs');
const SYNC_HOOK = join(HERE, '..', '..', 'hooks', 'dod-adr-sync.mjs');
const FIRST = 'docs/adr/0001-first.md', OTHER = 'docs/adr/0002-other.md';
const FIRST_TEXT = adrText(1, 'first', { touches: ['src/first/**', 'src/shared/**'] });
const FIRST_ROW = row(1, 'first', 'First', 'src/first/**`, `src/shared/**');
const MOVED_TEXT = FIRST_TEXT.replace('"src/first/**"', '"src/moved/**"');
const MOVED_ROW = row(1, 'first', 'First', 'src/moved/**`, `src/shared/**');
// other work: main moved src/tools/a.ts away while its ADR still names the old folder, and its row has an old title
const OTHER_TEXT = adrText(2, 'other', { touches: ['src/tools/**'] });
const OTHER_ROW = row(2, 'other', 'An old title', 'src/tools/**');
const MOVE = ['src/first/f.ts', 'src/moved/f.ts'];

// main: ADR 2 with its row, and src/tools/a.ts and src/shared/s.ts moved to lib/. mine: from the fork, with one own commit.
const BASE = newRepo();
BASE.put(FIRST, FIRST_TEXT);
BASE.put(README, index(FIRST_ROW));
for (const f of ['src/first/f.ts', 'src/tools/a.ts', 'src/tools/b.ts', 'src/shared/s.ts', 'src/shared/t.ts']) BASE.put(f, `the text of ${f}\n`.repeat(4));
BASE.commit('base');
BASE.g('branch', 'mine');
BASE.put(OTHER, OTHER_TEXT);
BASE.put(README, index(FIRST_ROW, OTHER_ROW));
BASE.put('lib/a.ts', BASE.read('src/tools/a.ts'));
BASE.put('lib/s.ts', BASE.read('src/shared/s.ts'));
BASE.g('rm', '-q', 'src/tools/a.ts', 'src/shared/s.ts');
BASE.commit('other');
BASE.g('checkout', '-q', 'mine');
BASE.put('mine.txt', 'mine\n');
BASE.commit('mine');

/** The branch with the merge of main in the index, not committed yet. */
function merging() {
  const r = copyRepo(BASE);
  r.g('merge', '-q', '--no-commit', '--no-ff', 'main');
  return r;
}
/** Main checked out, no merge open. */
function onMain() {
  const r = copyRepo(BASE);
  r.g('checkout', '-q', 'main');
  return r;
}
const moveOwn = r => r.g('mv', 'src/first', 'src/moved');
const sync = r => syncRepo({ repo: r.repo, renames: stagedRenames(r.repo), files: repoFiles(r.repo, { staged: true }), stage: true });
function commitWithHook(r) {
  assert.ok(installHook({ repo: r.repo, dodMjs: DOD_MJS }).installed);
  const c = spawnSync('git', ['-C', r.repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'merge'], { encoding: 'utf8', env: { ...GIT_ENV, DOD_ADR_PRECOMMIT_HOOK_ENABLED: '' } });
  assert.equal(c.status, 0, c.stderr);
  return c.stderr;
}
function agentMoved(r, command) {
  const input = JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command }, cwd: r.repo });
  const h = spawnSync(process.execPath, [SYNC_HOOK], { input, encoding: 'utf8', env: { ...GIT_ENV, DOD_ADR_TOUCHES_SYNC_ENABLED: '' } });
  assert.equal(h.status, 0, h.stderr);
  return h.stdout;
}
const adrFiles = r => [FIRST, OTHER, README].map(f => r.read(f));

describe('a merge brings in another ADR and moved files', () => {
  // Merge / happy
  it('should list only the move of the branch when the merged side moved files too', () => {
    const r = merging();
    assert.deepEqual(stagedRenames(r.repo), []);
    moveOwn(r);
    assert.deepEqual(stagedRenames(r.repo), [MOVE]);
  });

  // Merge / edge
  it('should list the move of a file that only the branch has when a merge is open', () => {
    const r = merging();
    r.g('mv', 'mine.txt', 'own.txt');
    assert.deepEqual(stagedRenames(r.repo), [['mine.txt', 'own.txt']]);
  });

  // Merge / happy
  it('should commit every ADR and the index as the merged side has them when the pre-commit hook runs in the merge', () => {
    const r = merging();
    assert.equal(commitWithHook(r), '');
    assert.equal(r.g('rev-list', '--parents', '-1', 'HEAD').trim().split(' ').length, 3);
    assert.equal(r.g('diff', 'main', 'HEAD', '--', 'docs'), '');
    assert.deepEqual(adrFiles(r), [FIRST_TEXT, OTHER_TEXT, index(FIRST_ROW, OTHER_ROW)]);
  });

  // Merge / edge
  it('should follow the move of the branch and leave the other ADR and its row when both moved files in one merge commit', () => {
    const r = merging();
    moveOwn(r);
    assert.match(commitWithHook(r), /dod-adr: docs\/adr\/0001-first\.md: src\/first\/\*\* -> src\/moved\/\*\*/);
    assert.deepEqual([FIRST, OTHER, README].map(f => r.g('show', `HEAD:${f}`)), [MOVED_TEXT, OTHER_TEXT, index(MOVED_ROW, OTHER_ROW)]);
  });

  // Merge / fail
  it('should leave the other ADR and its row byte-equal when the agent moves a file of the branch in the merge', () => {
    const r = merging();
    moveOwn(r);
    assert.match(agentMoved(r, 'git mv src/first src/moved'), /0001-first\.md: src\/first\/\*\* -> src\/moved\/\*\*/);
    assert.deepEqual(adrFiles(r), [MOVED_TEXT, OTHER_TEXT, index(MOVED_ROW, OTHER_ROW)]);
  });
});

describe('a file moves with no merge open', () => {
  // Merge / fail
  it('should write only the row of the ADR that follows the move when another row is old', () => {
    const r = onMain();
    moveOwn(r);
    assert.deepEqual(sync(r), { changed: [FIRST, README], changes: [{ adr: FIRST, from: 'src/first/**', to: 'src/moved/**' }], warnings: [] });
    assert.deepEqual(adrFiles(r), [MOVED_TEXT, OTHER_TEXT, index(MOVED_ROW, OTHER_ROW)]);
    assert.equal(r.g('diff', '--name-only'), '');
  });

  // Merge / edge
  it('should add no row for another ADR when the index lacks it', () => {
    const r = onMain();
    r.put(README, index(FIRST_ROW));
    r.commit('no row');
    moveOwn(r);
    assert.match(agentMoved(r, 'git mv src/first src/moved'), /0001-first\.md/);
    assert.deepEqual(adrFiles(r), [MOVED_TEXT, OTHER_TEXT, index(MOVED_ROW)]);
  });

  // Merge / edge
  it('should follow a move that was in a merge when the merge is over and the branch moves the file again', () => {
    const r = merging();
    r.commit('merge');
    r.g('mv', 'src/tools', 'src/kit');
    assert.deepEqual(stagedRenames(r.repo), [['src/tools/b.ts', 'src/kit/b.ts']]);
    assert.deepEqual(sync(r).changes, [{ adr: OTHER, from: 'src/tools/**', to: 'src/kit/**' }]);
    assert.equal(r.read(OTHER), OTHER_TEXT.replace('src/tools/**', 'src/kit/**'));
  });
});
