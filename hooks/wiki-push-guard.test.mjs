// The push guard of the wiki (ADR 0038), in-process on temp git repos.
//   node --test hooks/wiki-push-guard.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, symlinkSync, truncateSync } from 'node:fs';
import { join } from 'node:path';
import { main } from '../skills/wiki/wiki.mjs';
import { git, repo, payload, push } from './fixtures/wiki.mjs';
import { respond as pushRespond } from './wiki-push-guard.mjs';

describe('wiki-push-guard', () => {
  // Push / fail
  it('should deny a push and a new pull request when the branch has code and no note', () => {
    const { dir } = repo();
    git(dir, 'tag', 'v1');
    for (const c of ['git push', 'git push -u origin feat/x', 'git push -u origin "$(git branch --show-current)"', 'git push origin $B', 'git push origin main feat/x', 'git push origin main && git push origin feat/x',
      'git push origin main && gh pr create', 'git push origin HEAD~0:refs/heads/x', 'git push origin heads/feat/x', 'git push --all', 'git push --mirror', 'gh pr create --fill', 'glab mr create', 'make && git push', "bash -c 'git push'"]) {
      assert.match(push(dir, c), /^wiki-push-guard: feat\/x: this branch has code and no work note\. .*wiki\.mjs note --body <file>, commit docs\/wiki\/, then push again\. WIKI_PUSH_GUARD_ENABLED=false turns this check off\.$/, c);
    }
  });

  // Push / happy
  it('should ask for the commit and then allow the push when the note is written', () => {
    const r = repo();
    r.note();
    assert.match(push(r.dir, 'git push'), /the work note is not in a commit.* Commit docs\/wiki\/, then push again/);
    r.commit('note');
    assert.equal(push(r.dir, 'git push'), null);
    assert.equal(push(r.dir, 'gh pr create'), null);
  });

  // Push / edge
  it('should allow the push when the note also tells of a file that is not in a commit', () => {
    const r = repo();
    r.write('src/later.js', 'x\n');
    r.note();
    git(r.dir, 'add', 'docs'); git(r.dir, 'commit', '-qm', 'note');
    assert.equal(push(r.dir, 'git push'), null);
  });

  // Push / fail
  it('should deny again when code is committed after the note', () => {
    const r = repo();
    r.note(); r.commit('note');
    r.write('src/b.js', 'new\n'); r.commit('three');
    assert.match(push(r.dir, 'git push'), /the code of this branch is newer than its work note/);
    git(r.dir, 'checkout', '-q', 'main');
    assert.match(push(r.dir, 'git push origin feat/x'), /newer than its work note/, 'also from another branch');
    git(r.dir, 'checkout', '-q', 'feat/x');
    r.write('docs/x.md', 'text\n');
    r.note();
    assert.match(push(r.dir, 'git push'), /not in a commit/);
  });

  // Push / edge
  it('should allow the push when only docs, main, a tag or a delete goes out', () => {
    const r = repo();
    for (const c of ['git push origin main', 'git push origin --delete feat/x', 'git push origin :feat/x', 'git push --tags', 'git push origin refs/tags/v1', 'git push --dry-run', 'git status', 'echo git push'])
      assert.equal(push(r.dir, c), null, c);
    const docs = repo({ code: false });
    docs.write('docs/a.md', 'x\n'); docs.write('README.md', 'x\n'); docs.commit('docs');
    assert.equal(push(docs.dir, 'git push'), null);
    git(r.dir, 'checkout', '-q', '--detach');
    assert.equal(push(r.dir, 'git push origin HEAD:x'), null, 'no branch is checked out');
  });

  // Push / edge
  it('should check the named branch when another one is checked out', () => {
    const r = repo();
    git(r.dir, 'checkout', '-q', 'main');
    assert.match(push(r.dir, 'git push origin feat/x'), /no work note/);
    for (const c of ['git push --all', 'gh pr create --head feat/x', "git push origin 'refs/heads/*:refs/heads/*'"]) assert.match(push(r.dir, c), /^wiki-push-guard: feat\/x: /, c);
    git(r.dir, 'tag', 'v1', 'feat/x');
    for (const c of ['git push', 'git push origin nope', 'git push origin v1', 'git push origin origin/main']) assert.equal(push(r.dir, c), null, c);
  });

  // Push / edge
  it('should refuse a commit and a push in one line when the repo has a wiki', () => {
    const r = repo();
    r.note();
    assert.match(push(r.dir, 'git add . && git commit -m x && git push'), /Run that part first, then the push alone/);
    assert.match(push(r.dir, 'git switch main && git push'), /changes the branch or adds a commit/);
    for (const c of ['git checkout -b feat/y && git push -u origin feat/y', 'git branch z && git push origin z']) assert.match(push(r.dir, c), /Run that part first/, c);
    assert.equal(push(r.dir, 'git commit -m x && git push --tags'), null);
    assert.equal(push(r.dir, 'cd $OTHER && git push'), null, 'nobody knows the folder');
    assert.equal(push(r.dir, 'git commit -m x'), null);
  });

  // Push / fail
  it('should refuse the push when the commit or the switch before it is in another folder of the repo', () => {
    const r = repo(), other = repo();
    r.note(); r.commit('note');
    git(r.dir, 'branch', 'release/1.x');
    git(r.dir, 'update-ref', 'refs/remotes/origin/next.x', 'HEAD');
    for (const c of ['git commit -am x && cd src && git push', 'cd src && git commit -am x && cd .. && git push', 'git commit -am x && git -C . push', `git -C "${r.dir}" commit -am x && git push`,
      'git checkout -b y && cd src && git push', 'git checkout release/1.x && git push', 'git checkout next.x && git push', 'git checkout - && git push']) assert.match(push(r.dir, c), /Run that part first/, c);
    for (const c of ['git checkout src/a.js && git push', 'git checkout a.js && git push', `git -C "${other.dir}" commit -am x && git push`, 'cd $X && git checkout a.js && git commit -m x; git push']) assert.equal(push(r.dir, c), null, c);
    assert.equal(push(r.dir, `git -C "${other.dir}" commit -m x; git -C src push;`.repeat(3)), null);
  });

  // Push / edge
  it('should read the repo of the command when the session is in another folder', () => {
    const r = repo(), other = repo({ wiki: false });
    assert.match(push(r.base, 'cd "my repo" && git push'), /no work note/);
    assert.match(push(other.dir, `git -C "${r.dir}" push`), /no work note/);
    assert.equal(push(r.dir, `git -C "${other.dir}" push`), null);
    assert.match(push(r.dir, 'cd none/yet && git push'), /no work note/);
    assert.equal(push(r.dir, 'cd ~/none-of-this && git push'), null);
    symlinkSync(r.dir, join(r.base, 'link'));
    assert.match(push(join(r.base, 'link', 'src'), 'git push'), /no work note/);
  });

  // Compat / edge
  it('should allow the push when git knows no default branch or the repo has no commit', () => {
    const r = repo();
    git(r.dir, 'update-ref', '-d', 'refs/remotes/origin/main'); git(r.dir, 'branch', '-m', 'main', 'work');
    assert.equal(push(r.dir, 'git push'), null, 'nothing to compare with');
    git(r.dir, 'branch', '-m', 'work', 'main'); git(r.dir, 'checkout', '-q', '--orphan', 'other'); r.write('src/a.js', '9\n'); r.commit('no parent');
    assert.equal(push(r.dir, 'git push'), null, 'no common commit');
    const empty = join(r.base, 'empty');
    mkdirSync(empty); git(empty, 'init', '-q', '-b', 'feat/x');
    assert.equal(main(['init'], { cwd: empty, env: {} }).code, 0);
    assert.equal(push(empty, 'git push'), null);
  });

  // Push / edge
  it('should leave the git folder as it is when the disk has new files', () => {
    const r = repo();
    const objects = () => git(r.dir, 'count-objects').trim();
    r.write('big.bin', 'x'.repeat(100_000)); r.write('"x.js', 'odd name\n');
    const before = objects();
    assert.match(push(r.dir, 'git push'), /no work note/);
    assert.equal(objects(), before);
    r.note();
    assert.match(push(r.dir, 'git push'), /not in a commit/, 'the disk is read now');
    truncateSync(join(r.dir, 'big.bin'), 3_000_000_000);
    assert.match(push(r.dir, 'git push'), /newer than its work note/, 'a file over the limit is left out');
  });

  // Compat / fail
  it('should leave a wiki alone when others made it or the user declined it', () => {
    const r = repo({ wiki: false });
    r.write('docs/wiki/index.md', '# Our wiki\n'); r.commit('human wiki');
    assert.equal(push(r.dir, 'git push'), null);
    const mine = repo();
    mine.run('decline');
    assert.equal(push(mine.dir, 'git push'), null);
  });

  // Compat / happy
  it('should print nothing when the repo has no wiki, the tool is not Bash or the payload is broken', () => {
    const { dir } = repo({ wiki: false });
    assert.equal(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'maybe' }), null);
    assert.equal(pushRespond(payload(repo().dir, 'git push', 'Edit'), {}), '');
    for (const raw of ['', '{', 'null', '{"tool_name":"Bash"}']) assert.equal(pushRespond(raw, {}), '', raw);
  });

  // Flags / fail
  it('should allow the push when the flag is false and deny with the fix when it is not valid', () => {
    const { dir } = repo();
    assert.equal(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'false' }), null);
    assert.match(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: 'TRUE' }), /no work note/);
    assert.match(push(dir, 'git push', { WIKI_PUSH_GUARD_ENABLED: '0' }), /WIKI_PUSH_GUARD_ENABLED=0 is not valid: use true or false/);
    assert.equal(push(dir, 'ls', { WIKI_PUSH_GUARD_ENABLED: '0' }), null);
  });
});
