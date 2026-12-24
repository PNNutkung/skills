// Unit tests for readLine (ADR 0038): what a shell line does with git, gh and glab. The parser and unwrap come from the hooks.
//   node --test skills/wiki/pushes.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { parse } from '../../hooks/zt-guard.mjs';
import { unwrap } from '../../hooks/wait-guard.mjs';
import { ALL, TAGS, readLine } from './pushes.mjs';

const full = line => readLine(line, { parse, unwrap });
const read = line => { const { targets, commits, ...rest } = full(line); return rest; };
const targets = line => full(line).targets.map(t => [t.kind, t.dir, t.rev, t.moved]);
const NONE = { push: false, commit: false, pr: false, branch: null, deletes: false, tags: false, dir: null };
const gives = (line, over) => assert.deepEqual(read(line), { ...NONE, ...over }, String(line));
const pushes = line => assert.equal(read(line).push, true, line);
const quiet = line => assert.deepEqual(read(line), NONE, line);

describe('push', () => {
  // Push / happy
  it('should give a push and no branch when the line is a bare git push', () => {
    gives('git push', { push: true });
    gives('git push origin', { push: true });
  });

  // Push / happy
  it('should find the push when it follows an operator or sits in a group or substitution', () => {
    for (const c of ['cd . ; git push', 'true && git push', 'false || git push', 'echo x | git push', 'ls, ; git push', 'a & git push', '(git push)', '{ git push; }',
      'x=$(git push)', 'echo `git push`', 'if true; then git push; fi', 'ls\ngit push']) pushes(c);
  });

  // Push / edge
  it('should find the push when a shell, eval or a wrapper runs it', () => {
    for (const c of ["bash -c 'git push'", 'sh -c "cd . && git push"', "bash -lc 'git push'", 'eval git push', "eval 'git push'", 'env A=1 git push',
      'timeout 60 git push', 'sudo git push', 'nohup nice -n 5 git push', 'A=1 git push', '/usr/bin/git push']) pushes(c);
  });

  // Push / edge
  it('should find the push when git has global options before push', () => {
    for (const c of ['git -c a.b=c push', 'git --git-dir x push', 'git --git-dir=x push', 'git --no-pager push', 'git --work-tree y push', 'git -C d -c k=v --no-pager push']) pushes(c);
  });

  // Push / edge
  it('should find the push at three levels of a shell in a shell, and not when there are four', () => {
    pushes('eval eval eval git push');
    quiet('eval eval eval eval git push');
    quiet("bash 'git push'");
    pushes("bash -c 'git push' name");
    quiet("node -c 'git push'");
  });

  // Push / edge
  it('should find the push when the git command before it has only options', () => {
    pushes('git -C x; git push');
  });

  // Push / edge
  it('should give the folder of the first target when the line pushes from two folders', () => {
    gives('git -C a push && git -C b push', { push: true, dir: 'a' });
  });

  // Push / edge
  it('should tell a push that only deletes or only sends tags when flags say so', () => {
    const only = line => { const { deletes, tags } = read(line); return { deletes, tags }; };
    assert.deepEqual(only('git push --all'), { deletes: false, tags: false });
    assert.deepEqual(only('git push origin --delete x'), { deletes: true, tags: false });
    assert.deepEqual(only('git push origin tag v1'), { deletes: false, tags: true });
  });

  // Push / edge
  it('should call the target moved when the line checks out a branch before the push', () => {
    assert.deepEqual(targets('git checkout feat/y && git push'), [['push', null, null, true]]);
    assert.deepEqual(targets('git checkout a.js && git push'), [['push', null, null, false]]);
  });

  // Push / fail
  it('should give nothing when the line does not push', () => {
    for (const c of ['', 'ls', 'git status', 'git stash push', 'git stash push -m x', 'echo git push', "echo 'git push'", 'grep "git push" a', 'git log --grep=push',
      'git push --dry-run', 'git push -n origin main', 'gh pr view', 'gh pr list', 'glab mr view', 'gh issue create', 'command -v git push']) quiet(c);
  });

  // Push / edge
  it('should give a commit and no push when the commit message says git push', () => {
    gives('git commit -m "git push"', { commit: true });
  });

  // Private / happy
  it('should give a commit when the line commits, and none when the commit is a dry run', () => {
    gives('git commit -am x', { commit: true });
    gives('git -C sub commit -m x', { commit: true, dir: 'sub' });
    quiet('git commit --dry-run');
  });

  // Push / edge
  it('should give both a commit and a push when one line does both', () => {
    gives('git commit -m x && git push', { commit: true, push: true });
  });

  // Push / happy
  it('should give a pr when gh or glab makes a pull or merge request', () => {
    for (const c of ['gh pr create', 'gh pr new', 'glab mr create', 'glab mr new', 'gh -R o/r pr create', 'gh pr -R o/r create', 'glab -R o/r mr create',
      'glab mr -R o/r new', 'gh pr create --fill --title "a b"', "bash -c 'gh pr create'"]) gives(c, { pr: true });
  });
});

describe('branch, deletes and tags', () => {
  // Push / happy
  it('should give the local side of the refspec when the push names a branch', () => {
    const cases = { 'git push origin feat/x': 'feat/x', 'git push -u origin a': 'a', 'git push origin a:b': 'a', 'git push origin +a:b': 'a', 'git push origin +a': 'a',
      'git push origin refs/heads/a': 'a', 'git push --force origin a b': 'a', 'git push origin refs/tags/v1 feat/y': 'feat/y' };
    for (const [line, branch] of Object.entries(cases)) gives(line, { push: true, branch });
  });

  // Push / edge
  it('should give no branch when the refspec is HEAD or the at sign', () => {
    for (const c of ['git push origin HEAD', 'git push origin HEAD:x', 'git push origin @']) gives(c, { push: true });
  });

  // Push / happy
  it('should give deletes when the push only removes branches', () => {
    for (const c of ['git push --delete origin a', 'git push -d origin a', 'git push origin --delete a b', 'git push origin :a', 'git push origin :a :b', 'git push origin :a && git push -d origin b']) {
      assert.equal(read(c).push, true, c);
      assert.equal(read(c).deletes, true, c);
    }
  });

  // Push / fail
  it('should give no deletes when some push also sends commits', () => {
    for (const c of ['git push origin :a b', 'git push -d origin a && git push', 'git push origin a', 'git push']) assert.equal(read(c).deletes, false, c);
  });

  // Push / happy
  it('should give tags when every push sends only tags', () => {
    for (const c of ['git push --tags', 'git push origin --tags', 'git push origin tag v1', 'git push origin refs/tags/v1 refs/tags/v2', 'git push --tags && git push origin tag v2']) {
      assert.equal(read(c).push, true, c);
      assert.equal(read(c).tags, true, c);
    }
  });

  // Push / fail
  it('should give no tags when a push also sends a branch', () => {
    for (const c of ['git push origin main --tags', 'git push origin refs/tags/v1 main', 'git push --tags && git push', 'git push']) assert.equal(read(c).tags, false, c);
  });
});

describe('targets', () => {
  // Push / happy
  it('should give one target for each thing when a line pushes several', () => {
    assert.deepEqual(targets('git push origin main feat/x'), [['push', null, 'main', false], ['push', null, 'feat/x', false]]);
    assert.deepEqual(targets('git push origin main && git -C sub push origin b'), [['push', null, 'main', false], ['push', 'sub', 'b', false]]);
    assert.deepEqual(targets('git push origin main && gh pr create'), [['push', null, 'main', false], ['pr', null, null, false]]);
    assert.deepEqual(targets('git push origin :a refs/tags/v1 heads/b HEAD~0:refs/heads/x'), [['push', null, 'heads/b', false], ['push', null, 'HEAD~0', false], ['tag', null, 'refs/tags/v1', false]]);
  });

  // Push / edge
  it('should give what is checked out when the name is a variable or a command', () => {
    for (const w of ['"$(git branch --show-current)"', '$B', '"$BRANCH"', 'HEAD', 'HEAD:refs/heads/z'])
      assert.deepEqual(targets(`git push -u origin ${w}`).find(t => t[0] === 'push'), ['push', null, null, false], w);
  });

  // Push / edge
  it('should give every branch when the push has --all, --mirror or a star', () => {
    for (const c of ['git push --all', 'git push origin --branches', "git push origin 'refs/heads/*:refs/heads/*'"]) assert.deepEqual(targets(c), [['push', null, ALL, false]], c);
    assert.deepEqual(targets('git push --mirror origin'), [['push', null, ALL, false], ['tag', null, TAGS, false]]);
  });

  // Private / happy
  it('should give the tags when the push sends them', () => {
    assert.deepEqual(targets('git push --tags'), [['tag', null, TAGS, false]]);
    assert.deepEqual(targets('git push --follow-tags'), [['push', null, null, false]], 'only tags on commits that the branch sends');
    assert.deepEqual(targets('git push origin tag v1 v2'), [['tag', null, 'refs/tags/v1', false], ['tag', null, 'refs/tags/v2', false]]);
    assert.deepEqual(targets('git push -d origin v1'), []);
  });

  // Push / edge
  it('should give the head branch when a pull request names one', () => {
    for (const c of ['gh pr create --head feat/x', 'gh pr create -H me:feat/x', 'gh pr create --head=feat/x', 'glab mr create -s feat/x', 'glab mr create --source-branch=feat/x']) assert.deepEqual(targets(c), [['pr', null, 'feat/x', false]], c);
    assert.deepEqual(targets('gh pr create --head'), [['pr', null, null, false]]);
    assert.deepEqual(targets('gh --repo=o/r pr create'), [['pr', null, null, false]]);
  });

  // Push / fail
  it('should say moved when a commit or a switch comes before the push', () => {
    assert.deepEqual(targets('git commit -m x && git push'), [['push', null, null, true]]);
    assert.deepEqual(targets('git switch b && git push'), [['push', null, null, true]]);
    assert.deepEqual(targets('git checkout b; git push origin b'), [['push', null, 'b', false]]);
    assert.deepEqual(targets('git checkout -- a.js && git push'), [['push', null, null, false]]);
    assert.deepEqual(targets('git push && git commit -m x'), [['push', null, null, false]]);
    const moved = c => targets(c)[0][3];
    for (const c of ['git checkout -b b && git push origin b', 'git switch -c b && git push origin b', 'git branch b && git push origin b', 'git switch -c b && git push', 'git checkout --orphan b; git push',
      'git cherry-pick abc && git push', 'git revert HEAD && git push', 'git am x.patch && git push']) assert.equal(moved(c), true, c);
    for (const c of ['git checkout src/a.js && git push', 'git checkout . && git push', 'git checkout main a && git push', 'git branch && git push', 'git branch b && git push', 'git branch -d b && git push origin b', 'git branch --list b && git push',
      'git -C /other commit -m x && git push', 'git switch -c b && git push origin c', 'git fetch && git push', 'git cherry-pick --abort; git push', 'git revert --quit; git push']) assert.equal(moved(c), false, c);
    for (const c of ['git checkout - && git push', 'git switch - && git push']) assert.equal(moved(c), true, c);
  });

  // Push / edge
  it('should ask git and the disk when a name can be a file and a folder can be the same repo', () => {
    const asked = [];
    const tools = { parse, unwrap, same: (a, b) => [a, b].every(d => d === null || d === 'src'), isRef: (dir, name) => { asked.push([dir, name]); return name === 'release/1.x'; } };
    const moved = line => readLine(line, tools).targets[0].moved;
    assert.equal(moved('git checkout release/1.x && git push'), true);
    assert.equal(moved('git -C src checkout a.js && git push'), false);
    assert.deepEqual(asked, [[null, 'release/1.x'], ['src', 'a.js']]);
    assert.equal(moved('git commit -m x && cd src && git push'), true);
    assert.equal(moved('git -C lib commit -m x && git push'), false);
  });

  // Private / happy
  it('should give the folder of each commit when a line has several', () => {
    assert.deepEqual(full('git commit -m a && git -C sub commit -m b').commits, [null, 'sub']);
  });
});

describe('folder', () => {
  // Push / edge
  it('should follow pushd, popd, cd - and a subshell when they come before the push', () => {
    const cases = { 'pushd a && git push': 'a', 'pushd a; popd; git push': null, 'cd a && cd - && git push': null, 'cd a; cd b; git push': 'a/b', '(cd a); git push': null, '(cd a && git push)': 'a',
      'cd && git push': '~', 'cd ~/x && git push': '~/x', 'cd a && cd /b && git push': '/b', "cd a && bash -c 'cd b && git push'": 'a/b', "bash -c -- 'git push'": null,
      'git --git-dir=a/.git push': 'a', 'git --git-dir a/.git push': 'a', 'git --git-dir a.git push': null, 'cd "$HOME/x" && git push': '~/x', 'cd ${HOME} && git push': '~', 'cd $OTHER && git push': '$OTHER', 'cd "$(git rev-parse --show-toplevel)" && git push': null };
    for (const [line, dir] of Object.entries(cases)) assert.deepEqual(targets(line).map(t => t[1]), [dir], line);
  });

  // Push / happy
  it('should give the folder when cd or -C names one before the push', () => {
    assert.equal(read('cd sub && git push').dir, 'sub');
    assert.equal(read('git -C sub push').dir, 'sub');
    assert.equal(read('cd /a/b; git push').dir, '/a/b');
    assert.equal(read('cd "a b/ไทย" && git push').dir, 'a b/ไทย');
  });

  // Push / edge
  it('should join the folders when cd and -C both name one', () => {
    assert.equal(read('cd a && git -C b push').dir, join('a', 'b'));
  });
});

describe('bad input', () => {
  // Push / edge
  it('should give nothing when the line is not a string', () => {
    for (const v of [undefined, null, 7, {}, ['git push']]) assert.deepEqual(read(v), NONE);
  });

  // Push / fail
  it('should give nothing when the parser cannot read the line', () => {
    const bad = () => { throw new Error('cannot parse'); };
    assert.deepEqual(readLine('git push', { parse: bad, unwrap }), { ...NONE, commits: [], targets: [] });
  });
});
