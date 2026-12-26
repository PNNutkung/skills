// The push guard of the wiki (ADR 0038), in-process on temp git repos.
//   node --test hooks/wiki-push-guard.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, symlinkSync, truncateSync } from 'node:fs';
import { join } from 'node:path';
import { main } from '../skills/wiki/wiki.mjs';
import { MAIL, git, repo, payload, push } from './fixtures/wiki.mjs';
import { pushProblem } from '../skills/wiki/repo.mjs';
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

  /** A repo whose wiki on main has the page a.md, which covers src/a.js; the branch has its work note in a commit. */
  function withPage() {
    const r = repo({ code: false });
    git(r.dir, 'checkout', '-q', 'main');
    r.write('../page.md', '---\ntitle: A\nsummary: How a works.\ncovers: ["src/a.js"]\n---\n\n## How it works now\n\n- One ([a](../../src/a.js)).\n\n## Tried, and it failed\n\n- none\n\n## Traps\n\n- none\n\n## Open work\n\n- none\n');
    const made = r.run('page', '--name', 'a', '--body', '../page.md');
    assert.equal(made.code, 0, JSON.stringify(made.out));
    r.commit('page');
    git(r.dir, 'push', '-q', 'origin', 'main');
    git(r.dir, 'checkout', '-q', 'feat/x'); git(r.dir, 'merge', '-q', 'main');
    return r;
  }

  // Push / fail
  it('should deny the push until the page is confirmed and committed when the branch changed a file that the page covers', () => {
    const r = withPage();
    r.write('src/a.js', '2\n'); r.note(); r.commit('two');
    const why = /^wiki-push-guard: feat\/x: the commit holds 1 wiki error that CI would find: docs\/wiki\/a\.md:1: this branch changed src\/a\.js: read the page again, then run wiki\.mjs page \(new text\) or wiki\.mjs confirm a\.md \(still right\)\. The tool is \S+wiki\.mjs\. Then commit docs\/wiki\/ and push again\. WIKI_PUSH_GUARD_ENABLED=false/;
    assert.match(push(r.dir, 'git push'), why);
    git(r.dir, 'checkout', '-q', 'main');
    assert.match(push(r.dir, 'git push origin feat/x'), why, 'also from another branch');
    git(r.dir, 'checkout', '-q', 'feat/x');
    assert.equal(r.run('confirm', 'a').code, 0);
    assert.match(push(r.dir, 'git push'), why, 'the commit counts, not the disk');
    r.commit('confirm');
    assert.equal(push(r.dir, 'git push'), null);
    assert.equal(r.run('check').code, 0, 'the same answer as wiki.mjs check');
  });

  // Push / fail
  it('should deny the push when the branch broke a page or the index, and show 5 errors at most', () => {
    const r = withPage();
    r.write('docs/wiki/a.md', `${readFileSync(join(r.dir, 'docs/wiki/a.md'), 'utf8')}${'\n- no source here'.repeat(6)}\n`); r.commit('six lines with no source');
    const text = push(r.dir, 'git push');
    assert.match(text, /the commit holds 6 wiki errors that CI would find: /);
    assert.equal(text.match(/no source: add a link/g).length, 5);
    assert.match(text, /; \.\.\.\. The tool/);
    git(r.dir, 'reset', '-q', '--hard', 'HEAD~1');
    r.write('docs/wiki/index.md', `${readFileSync(join(r.dir, 'docs/wiki/index.md'), 'utf8')}more\n`); r.commit('index by hand');
    assert.match(push(r.dir, 'git push'), /1 wiki error that CI would find: docs\/wiki\/index\.md:1: not up to date: run wiki\.mjs index\./);
    r.run('index'); r.commit('index');
    assert.equal(push(r.dir, 'git push'), null);
  });

  // Push / edge
  it('should allow the push when the error is not of this branch, is private text, or the branch is older than the wiki', () => {
    const r = withPage();
    git(r.dir, 'checkout', '-q', 'main');
    r.write('src/a.js', '3\n'); r.write('docs/wiki/b.md', 'no form\n'); r.commit('main is wrong'); git(r.dir, 'push', '-q', 'origin', 'main');
    git(r.dir, 'checkout', '-q', 'feat/x'); git(r.dir, 'merge', '-q', 'main');
    r.write('src/b.js', '1\n'); r.commit('other file'); r.note(); r.commit('note');
    assert.equal(r.run('check').code, 1, 'the check sees the page of main');
    assert.equal(push(r.dir, 'git push'), null);
    r.write('docs/wiki/log/x.txt', `${MAIL}\n`); r.commit('private');
    assert.equal(push(r.dir, 'git push'), null, 'wiki-private-guard has its own flag');
    git(r.dir, 'checkout', '-q', '-b', 'before', 'main'); git(r.dir, 'rm', '-rq', 'docs/wiki'); r.write('docs/wiki/old.txt', 'a folder that is no wiki\n'); r.commit('no index here');
    git(r.dir, 'checkout', '-q', 'feat/x');
    assert.equal(push(r.dir, 'git push origin before'), null);
  });

  // Push / edge
  it('should not read the pages when the push sends the default branch, a tag, or a branch with no common commit', () => {
    const r = withPage(), asked = [], pages = (root, { tip }) => { asked.push(tip); return []; };
    git(r.dir, 'tag', 'v1');
    for (const rev of ['main', 'v1']) assert.equal(pushProblem(r.dir, rev, pages), null);
    git(r.dir, 'checkout', '-q', '--orphan', 'alone'); r.commit('no parent');
    assert.equal(pushProblem(r.dir, 'alone', pages), null);
    assert.deepEqual(asked, []);
    assert.equal(pushProblem(r.dir, 'feat/x', pages), null);
    assert.deepEqual(asked, ['refs/heads/feat/x']);
  });

  // Push / edge
  it('should deny only the new errors when main already had errors in the same page or an old index', () => {
    const r = withPage(), page = 'docs/wiki/a.md', add = (file, text) => r.write(file, `${readFileSync(join(r.dir, file), 'utf8')}${text}`);
    git(r.dir, 'checkout', '-q', 'main');
    add(page, `- main has no source\n${'<!-- long -->'.repeat(600)}\n`); add('docs/wiki/index.md', 'by hand\n'); r.commit('main is wrong'); git(r.dir, 'push', '-q', 'origin', 'main');
    git(r.dir, 'checkout', '-q', 'feat/x'); git(r.dir, 'merge', '-q', 'main');
    r.write('src/b.js', '1\n'); r.note(); r.commit('code and its note');
    assert.equal(push(r.dir, 'git push'), null, 'a new note does not make the index of main an error of this branch');
    add(page, '- see [a](../../src/a.js)\n'); r.commit('a right line');
    assert.equal(push(r.dir, 'git push'), null);
    add(page, '- one more with no source\n'); r.commit('a wrong line');
    assert.match(push(r.dir, 'git push'), /2 wiki errors that CI would find: docs\/wiki\/a\.md:\d+: no source.*; docs\/wiki\/a\.md:\d+: no source/);
  });

  // Push / fail
  it('should deny the push when the branch removed a file that a page it did not change links to', () => {
    const r = withPage();
    git(r.dir, 'checkout', '-q', 'main');
    r.write('src/z.js', '1\n'); r.write('docs/wiki/a.md', readFileSync(join(r.dir, 'docs/wiki/a.md'), 'utf8').replace('One ([a](../../src/a.js))', 'One ([z](../../src/z.js))')); r.commit('link'); git(r.dir, 'push', '-q', 'origin', 'main');
    git(r.dir, 'checkout', '-q', 'feat/x'); git(r.dir, 'merge', '-q', 'main');
    git(r.dir, 'rm', '-q', 'src/z.js'); r.note(); r.commit('gone');
    assert.match(push(r.dir, 'git push'), /docs\/wiki\/a\.md:\d+: the link to \.\.\/\.\.\/src\/z\.js goes to no file/);
  });

  // Push / fail
  it('should name the files to commit when the page was confirmed with changes that are not in the commit', () => {
    const r = withPage(), page = 'docs/wiki/a.md';
    r.write(page, readFileSync(join(r.dir, page), 'utf8').replace('"src/a.js"', '"src/**", "docs/**"'));
    r.write('src/a.js', '2\n'); r.note(); r.run('confirm', 'a'); r.run('index'); r.commit('two');
    r.write('src/a.js', '3\n'); r.note(); r.commit('three');
    r.write('src/new.js', '1\n'); r.write('other.js', '1\n'); r.write('docs/wiki/log/x.txt', '1\n'); r.run('confirm', 'a'); git(r.dir, 'commit', '-qm', 'confirm', '--', 'docs/wiki/a.md');
    assert.match(push(r.dir, 'git push'), /a\.md:1: it was confirmed with changes that are not in this commit \(src\/new\.js\): commit them too, or stash them \(git stash -u\) and run wiki\.mjs confirm a\.md again\. The tool/);
    git(r.dir, 'add', 'src/new.js'); git(r.dir, 'commit', '-qm', 'the file too');
    r.note(); r.commit('note');
    assert.equal(push(r.dir, 'git push'), null);
  });

  // Push / edge
  it('should tell of the missing note first when an earlier branch of the push has a wiki error', () => {
    const r = withPage();
    r.write('src/a.js', '2\n'); r.note(); r.commit('two');
    git(r.dir, 'checkout', '-q', '-b', 'zz', 'main'); r.write('src/c.js', '1\n'); r.commit('no note');
    assert.match(push(r.dir, 'git push --all'), /zz: this branch has code and no work note/);
  });

  // Push / edge
  it('should not read a link or a repo in the repo, and still check the pages, when the wiki holds one', () => {
    const r = withPage();
    r.write('docs/real.md', readFileSync(join(r.dir, 'docs/wiki/a.md'), 'utf8'));
    symlinkSync('../real.md', join(r.dir, 'docs/wiki/link.md')); r.run('index'); r.commit('link');
    assert.equal(push(r.dir, 'git push'), null);
    git(r.dir, 'reset', '-q', '--hard', 'HEAD~1');
    git(r.dir, 'update-index', '--add', '--cacheinfo', `160000,${git(r.dir, 'rev-parse', 'HEAD').trim()},docs/wiki/aaa`); git(r.dir, 'commit', '-qm', 'repo in the repo');
    assert.equal(push(r.dir, 'git push'), null);
    r.write('src/a.js', '2\n'); r.note(); git(r.dir, 'add', 'src', 'docs/wiki/log'); git(r.dir, 'commit', '-qm', 'two');
    assert.match(push(r.dir, 'git push'), /1 wiki error that CI would find: docs\/wiki\/a\.md:1: this branch changed src\/a\.js/);
  });
});
