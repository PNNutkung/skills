// The one lookup of the default branch (ADR 0054): verify and definition-of-done hold a byte copy of it, which rules/checks/copies.mjs compares.
//   node --test rules/checks/default-branch.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as dod from '../../skills/definition-of-done/default-branch.mjs';
import * as verify from '../../skills/verify/default-branch.mjs';
import * as wiki from '../../skills/wiki/default-branch.mjs';

const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'default-branch-')));
after(() => rmSync(TMP, { recursive: true, force: true }));
const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const origin = name => `refs/remotes/origin/${name}`, local = name => `refs/heads/${name}`;
let count = 0;
/** A repo on the branch `work` with one commit and these refs at it; head: where origin/HEAD points. */
function repo(refs = [], head) {
  const root = join(TMP, `r${++count}`);
  mkdirSync(root);
  git(root, 'init', '-q', '-b', 'work');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'one');
  for (const ref of refs) git(root, 'update-ref', ref, 'HEAD');
  if (head) git(root, 'symbolic-ref', origin('HEAD'), origin(head));
  return root;
}
const remove = (root, ref) => (ref === origin('HEAD') ? git(root, 'symbolic-ref', '-d', ref) : git(root, 'update-ref', '-d', ref));

const REMOTE = [['main', origin('main')], ['master', origin('master')]], LATE = [['develop', origin('develop')], ['trunk', origin('trunk')]];
const LOCAL = [['main', local('main')], ['master', local('master')]], LOCAL_LATE = [['develop', local('develop')], ['trunk', local('trunk')]];
const EVERY = [...REMOTE, ...LOCAL, ...LATE, ...LOCAL_LATE].map(([, ref]) => ref);

for (const [skill, { defaultBranchOf }] of Object.entries({ wiki, verify, 'definition-of-done': dod })) describe(`the lookup of the default branch in ${skill}`, () => {
  const mine = join(TMP, skill);
  mkdirSync(mine);
  // OldMain / happy
  it('should take origin/main when origin/HEAD is missing and the local main is behind', () => {
    const root = repo([local('main')]);
    git(root, 'commit', '-q', '--allow-empty', '-m', 'two');
    git(root, 'update-ref', origin('main'), 'HEAD');
    assert.notEqual(git(root, 'rev-parse', 'main'), git(root, 'rev-parse', origin('main')));
    assert.deepEqual(defaultBranchOf(root), { name: 'main', ref: 'refs/remotes/origin/main' });
  });

  // OneLookup / happy
  it('should take the next branch of the order when the one before it is removed', () => {
    const root = repo([...EVERY, origin('release/2')], 'release/2');
    for (const [name, ref, gone = ref] of [['release/2', origin('release/2'), origin('HEAD')], ...REMOTE, ...LOCAL, ...LATE, ...LOCAL_LATE]) {
      assert.deepEqual(defaultBranchOf(root), { name, ref });
      remove(root, gone);
    }
    assert.equal(defaultBranchOf(root), null);
  });

  // OneLookup / edge
  it('should take only the branches of origin when remote is true', () => {
    const root = repo([...EVERY, origin('release/2')], 'release/2');
    for (const [name, ref, gone = ref] of [['release/2', origin('release/2'), origin('HEAD')], ...REMOTE, ...LATE]) {
      assert.deepEqual(defaultBranchOf(root, { remote: true }), { name, ref });
      remove(root, gone);
    }
    assert.equal(defaultBranchOf(root, { remote: true }), null);
    assert.deepEqual(defaultBranchOf(root, { remote: false }), { name: 'main', ref: 'refs/heads/main' });
  });

  // OldMain / edge
  it('should use the local main or master when the repo has no remote', () => {
    assert.deepEqual(defaultBranchOf(repo([local('main')])), { name: 'main', ref: 'refs/heads/main' });
    assert.deepEqual(defaultBranchOf(repo([local('master')])), { name: 'master', ref: 'refs/heads/master' });
  });

  // OneLookup / fail
  it('should pass over origin/HEAD when it points outside the branches of origin', () => {
    for (const outside of ['refs/remotes/upstream/main', local('main')]) {
      const root = repo([origin('main'), local('main'), 'refs/remotes/upstream/main']);
      git(root, 'symbolic-ref', origin('HEAD'), outside);
      assert.deepEqual(defaultBranchOf(root), { name: 'main', ref: 'refs/remotes/origin/main' }, outside);
    }
  });

  // OldMain / fail
  it('should pass over origin/HEAD when it points to a branch that is gone', () => {
    const refs = [origin('main'), local('main')];
    assert.deepEqual(defaultBranchOf(repo(refs, 'gone')), { name: 'main', ref: 'refs/remotes/origin/main' });
    assert.deepEqual(defaultBranchOf(repo(refs, 'gone'), { remote: true }), { name: 'main', ref: 'refs/remotes/origin/main' });
  });

  // OneLookup / edge
  it('should take the branch when a tag or a local branch has the name of another entry', () => {
    const root = repo([local('master'), 'refs/tags/main', local('origin/main')]);
    assert.deepEqual(defaultBranchOf(root), { name: 'master', ref: 'refs/heads/master' });
  });

  // OneLookup / fail
  it('should give null and not throw when there is no known branch, no commit, no repo or no folder', () => {
    const empty = join(mine, 'empty'), plain = join(mine, 'plain');
    mkdirSync(empty);
    mkdirSync(plain);
    git(empty, 'init', '-q', '-b', 'main');
    for (const root of [repo(), empty, plain, join(mine, 'none')]) {
      assert.equal(defaultBranchOf(root), null, root);
      assert.equal(defaultBranchOf(root, { remote: true }), null, root);
    }
  });

  // OneLookup / edge
  it('should never ask the remote when origin has no branch here', () => {
    const root = repo([local('main')]), asked = join(mine, 'asked');
    git(root, 'config', 'protocol.ext.allow', 'always');
    git(root, 'remote', 'add', 'origin', `ext::touch ${asked}`);
    assert.equal(defaultBranchOf(root, { remote: true }), null);
    assert.deepEqual(defaultBranchOf(root), { name: 'main', ref: 'refs/heads/main' });
    assert.equal(existsSync(asked), false);
    assert.throws(() => git(root, 'ls-remote', 'origin'));
    assert.equal(existsSync(asked), true, 'a command that asks the remote leaves this file');
  });
});
