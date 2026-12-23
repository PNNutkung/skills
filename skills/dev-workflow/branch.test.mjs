// Integration: branch.mjs on real temp git repos (ADR 0034): which commits are this branch's own and which files each one changed.
// Run: node --test skills/dev-workflow/branch.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { baseRef, branchCommits, mergeFilesBySides } from './branch.mjs';

const lines = (...edits) => Array.from({ length: 12 }, (_, i) => edits.find(([n]) => n === i)?.[1] ?? `line ${i}`).join('\n') + '\n';

/** main holds `base`, HEAD is on feat/x. `use` gets the repo helpers; the folder is removed after it */
function withRepo(base, use, { initial = 'main' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'dw-branch-'));
  const argv = a => ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'maintenance.auto=false', '-c', 'core.hooksPath=/dev/null', ...a];
  const git = (...a) => execFileSync('git', argv(a), { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const put = files => {
    for (const [p, c] of Object.entries(files)) {
      if (c === null) { unlinkSync(join(root, p)); continue; }
      mkdirSync(dirname(join(root, p)), { recursive: true });
      writeFileSync(join(root, p), c);
    }
  };
  const commit = files => { put(files); git('add', '-A'); git('commit', '-qm', 'c'); return git('rev-parse', 'HEAD'); };
  /** git merge that may stop at a conflict; `files` are then written by hand and committed */
  const merge = (ref, files = {}) => {
    spawnSync('git', argv(['merge', '--no-ff', '--no-commit', ref]), { cwd: root });
    return commit(files);
  };
  try {
    git('init', '-q', '-b', initial);
    commit(base);
    git('checkout', '-q', '-b', 'feat/x');
    use({ root, git, commit, merge });
  } finally { rmSync(root, { recursive: true, force: true }); }
}
const filesOf = c => [...c.files].sort();
const onMain = (r, files) => { r.git('checkout', '-q', 'main'); const s = r.commit(files); r.git('checkout', '-q', 'feat/x'); return s; };

// Delta / happy
test('should list the commits of the branch oldest first when two are on top of main', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    const main = r.git('rev-parse', 'main');
    const one = r.commit({ 'b.js': 'b\n' });
    const two = r.commit({ 'a.js': 'a2\n', 'docs/n.md': 'n\n' });
    const got = branchCommits(r.root, 'main');
    assert.deepEqual(got.map(c => c.sha), [one, two]);
    assert.deepEqual(got.map(c => c.parents), [[main], [one]]);
    assert.deepEqual(got.map(filesOf), [['b.js'], ['a.js', 'docs/n.md']]);
  });
});

// Delta / edge
// no mutation operator edits the lines this test guards
// allow: Kill Delta
test('should return an empty list when the branch has no commit of its own', () => {
  withRepo({ 'a.js': 'a\n' }, r => assert.deepEqual(branchCommits(r.root, 'main'), []));
});

// Merge / happy
test('should leave out the commits of main and give the merge no files when the merge is clean', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    const own = r.commit({ 'b.js': 'b\n' });
    onMain(r, { 'c.js': 'c\n' });
    const m = r.merge('main');
    const got = branchCommits(r.root, 'main');
    assert.deepEqual(got.map(c => c.sha), [own, m]);
    assert.deepEqual(got[1].files, []);
    assert.equal(got[1].parents.length, 2);
  });
});

// Merge / fail
test('should list only the conflicted file when a merge was resolved by hand', () => {
  withRepo({ 'a.js': lines(), 'both.js': lines() }, r => {
    r.commit({ 'a.js': lines([5, 'ours']), 'both.js': lines([1, 'ours']) });
    onMain(r, { 'a.js': lines([5, 'theirs']), 'both.js': lines([10, 'theirs']) });
    const m = r.merge('main', { 'a.js': lines([5, 'by hand']) });
    const last = branchCommits(r.root, 'main').at(-1);
    assert.equal(last.sha, m);
    assert.deepEqual(last.files, ['a.js']);
  });
});

// Merge / edge
test('should list a file when the merge edits it although it had no conflict', () => {
  withRepo({ 'a.js': 'a\n', 'quiet.js': 'q\n' }, r => {
    r.commit({ 'b.js': 'b\n' });
    onMain(r, { 'c.js': 'c\n' });
    r.merge('main', { 'quiet.js': 'changed in the merge\n' });
    assert.deepEqual(branchCommits(r.root, 'main').at(-1).files, ['quiet.js']);
  });
});

// DocFiles / edge
test('should list both paths when a commit deletes one file and renames another', () => {
  withRepo({ 'gone.js': 'one\n', 'old.js': lines() }, r => {
    r.commit({ 'gone.js': null, 'old.js': null, 'docs/new.js': lines() });
    assert.deepEqual(filesOf(branchCommits(r.root, 'main')[0]), ['docs/new.js', 'gone.js', 'old.js']);
  });
});

// DocFiles / edge
test('should return paths unquoted when they hold spaces and non-ASCII letters', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    r.commit({ 'dir with space/café ไทย.js': 'x\n', 'q"uote.js': 'y\n' });
    assert.deepEqual(filesOf(branchCommits(r.root, 'main')[0]), ['dir with space/café ไทย.js', 'q"uote.js']);
  });
});

// Delta / edge
test('should return the same commits when the user git config changes the output', () => {
  withRepo({ 'old.js': lines(), 'é.js': lines() }, r => {
    r.commit({ 'old.js': null, 'new.js': lines(), 'é.js': lines([5, 'ours']) });
    onMain(r, { 'é.js': lines([5, 'theirs']) });
    r.merge('main', { 'é.js': lines([5, 'by hand']) });
    const plain = branchCommits(r.root, 'main');
    const cfg = join(r.root, '.git', 'user.gitconfig');
    writeFileSync(cfg, '[diff]\n\trenames = copies\n\tnoprefix = true\n\tmnemonicPrefix = true\n[core]\n\tquotePath = true\n[color]\n\tui = always\n\tdiff = always\n[log]\n\tshowSignature = true\n\tdecorate = full\n\tdiffMerges = off\n');
    const old = process.env.GIT_CONFIG_GLOBAL;
    process.env.GIT_CONFIG_GLOBAL = cfg;
    try {
      assert.deepEqual(branchCommits(r.root, 'main'), plain);
    } finally {
      if (old === undefined) delete process.env.GIT_CONFIG_GLOBAL;
      else process.env.GIT_CONFIG_GLOBAL = old;
    }
    assert.deepEqual(filesOf(plain[0]), ['new.js', 'old.js', 'é.js']);
    assert.deepEqual(plain.at(-1).files, ['é.js']);
  });
});

// OldRuns / happy
// baseRef moved here unchanged and no mutation operator edits the lines this test guards
// allow: Kill OldRuns
test('should return origin/HEAD first when the remote default branch and main both exist', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    r.git('update-ref', 'refs/remotes/origin/main', 'main');
    r.git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
    assert.equal(baseRef(r.root), 'origin/HEAD');
  });
});

// OldRuns / edge
// baseRef moved here unchanged and no mutation operator edits the lines this test guards
// allow: Kill OldRuns
test('should return main when there is no remote', () => {
  withRepo({ 'a.js': 'a\n' }, r => assert.equal(baseRef(r.root), 'main'));
});

// OldRuns / fail
// baseRef moved here unchanged and no mutation operator edits the lines this test guards
// allow: Kill OldRuns
test('should return null when the repo has no default branch', () => {
  withRepo({ 'a.js': 'a\n' }, r => assert.equal(baseRef(r.root), null), { initial: 'trunk' });
});

// ---------------------------------------------------------------- a merge read without git merge-tree --write-tree (git before 2.38)
const bySides = r => mergeFilesBySides(r.root, 'HEAD', r.git('rev-parse', 'HEAD^1', 'HEAD^2').split('\n'));

// Merge / happy
test('should give no file when a clean merge is read by its sides', () => {
  withRepo({ 'a.js': 'a\n', 'b.js': 'b\n' }, r => {
    r.commit({ 'a.js': 'ours\n', 'c.js': 'new\n' });
    onMain(r, { 'b.js': 'theirs\n' });
    r.merge('main');
    assert.deepEqual(bySides(r), []);
  });
});

// Merge / fail
test('should name each file changed by both sides or by the merge itself when a merge is read by its sides', () => {
  withRepo({ 'both.js': lines(), 'ours.js': 'x\n', 'theirs.js': 'x\n', 'none.js': 'x\n', 'clean.js': 'x\n' }, r => {
    r.commit({ 'both.js': lines([1, 'ours']), 'ours.js': 'ours\n', 'clean.js': 'ours\n' });
    onMain(r, { 'both.js': lines([10, 'theirs']), 'theirs.js': 'theirs\n' });
    r.merge('main', { 'ours.js': 'by hand\n', 'theirs.js': 'by hand\n', 'none.js': 'by hand\n' });
    assert.deepEqual(bySides(r), ['both.js', 'none.js', 'ours.js', 'theirs.js']);
  });
});

// Merge / edge
test('should name a file when the merge threw away the change of one side', () => {
  withRepo({ 'ours.js': 'x\n', 'theirs.js': 'x\n' }, r => {
    r.commit({ 'ours.js': 'ours\n' });
    onMain(r, { 'theirs.js': 'theirs\n' });
    r.merge('main', { 'ours.js': 'x\n', 'theirs.js': 'x\n' });
    assert.deepEqual(bySides(r), ['ours.js', 'theirs.js']);
  });
});

// Merge / edge
test('should name every file that differs from a parent when the two sides share no history', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    r.git('checkout', '-q', '--orphan', 'other');
    r.git('rm', '-rqf', '.');
    r.commit({ 'b.js': 'b\n' });
    r.git('checkout', '-q', 'feat/x');
    r.git('merge', '-q', '--no-edit', '--allow-unrelated-histories', 'other');
    assert.deepEqual(bySides(r), ['a.js', 'b.js']);
  });
});

// Merge / edge
test('should list what a merge of three parents brought in when git cannot redo it', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    for (const n of ['one', 'two']) { r.git('checkout', '-q', '-b', n, 'main'); r.commit({ [`${n}.js`]: 'x\n' }); }
    r.git('checkout', '-q', 'feat/x');
    r.commit({ 'own.js': 'x\n' });
    r.git('merge', '-q', '--no-edit', 'one', 'two');
    const last = branchCommits(r.root, 'main').at(-1);
    assert.equal(last.parents.length, 3);
    assert.deepEqual(filesOf(last), ['one.js', 'two.js']);
  });
});

// Merge / edge
test('should read a merge by its sides when git does not know merge-tree --write-tree', () => {
  withRepo({ 'a.js': 'a\n', 'b.js': 'b\n' }, r => {
    r.commit({ 'a.js': 'ours\n' });
    onMain(r, { 'b.js': 'theirs\n' });
    r.merge('main', { 'a.js': 'by hand\n' });
    // a git before 2.38: the option is unknown, every other call is the real git
    const bin = mkdtempSync(join(tmpdir(), 'dw-oldgit-')), real = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
    const path = process.env.PATH;
    try {
      writeFileSync(join(bin, 'git'), `#!/bin/sh\nfor a in "$@"; do [ "$a" = --write-tree ] && { echo seen >> "${join(bin, 'log')}"; exit 128; }; done\nexec "${real}" "$@"\n`);
      chmodSync(join(bin, 'git'), 0o755);
      process.env.PATH = `${bin}:${path}`;
      assert.deepEqual(branchCommits(r.root, 'main').at(-1).files, ['a.js']);
      assert.equal(readFileSync(join(bin, 'log'), 'utf8'), 'seen\n', 'the option was tried once');
    } finally { process.env.PATH = path; rmSync(bin, { recursive: true, force: true }); }
  });
});

// ---------------------------------------------------------------- a conflict closed by keeping one side whole (review of this branch: F1)
const BIN = n => Buffer.from([0, 1, 2, n]);
/** the files of the merge at HEAD as both readers give them */
const lastFiles = r => [filesOf(branchCommits(r.root, 'main').at(-1)), bySides(r)];

// Merge / fail
test('should list the file when one side deleted it and the merge kept the changed one', () => {
  withRepo({ 'auth.js': 'old\n', 'x.js': 'x\n' }, r => {
    r.commit({ 'auth.js': 'new\n' });
    onMain(r, { 'auth.js': null });
    r.merge('main', { 'auth.js': 'new\n' });
    assert.deepEqual(lastFiles(r), [['auth.js'], ['auth.js']]);
  });
});

// Merge / fail
test('should list the file when both sides changed a binary file and the merge kept ours', () => {
  withRepo({ 'logo.bin': BIN(1) }, r => {
    r.commit({ 'logo.bin': BIN(2) });
    onMain(r, { 'logo.bin': BIN(3) });
    r.merge('main', { 'logo.bin': BIN(2) });
    assert.deepEqual(lastFiles(r), [['logo.bin'], ['logo.bin']]);
  });
});

// Merge / fail
test('should list the file when a merge with two bases was edited by hand', () => {
  withRepo({ 'f.js': '0\n', 'g.js': '0\n' }, r => {
    const a = r.commit({ 'f.js': 'A\n' });
    const b = onMain(r, { 'g.js': 'B\n' });
    r.merge(b);
    r.git('checkout', '-q', 'main');
    r.merge(a);
    r.commit({ 'f.js': '0\n' });
    r.git('checkout', '-q', 'feat/x');
    r.commit({ 'own.js': 'x\n' });
    r.merge('main', { 'f.js': 'A\n' });
    assert.equal(r.git('merge-base', '--all', 'HEAD^1', 'HEAD^2').split('\n').length, 2, 'a criss-cross history');
    const [exact, wide] = lastFiles(r);
    assert.deepEqual(exact, ['f.js']);
    assert.ok(wide.includes('f.js'), wide.join());
  });
});

// Record / edge
test('should list a submodule when its ignore setting hides it from git diff', () => {
  withRepo({ 'a.js': 'a\n' }, r => {
    const pin = n => r.git('update-index', '--add', '--cacheinfo', `160000,${String(n).repeat(40)},dep`);
    writeFileSync(join(r.root, '.gitmodules'), '[submodule "dep"]\n\tpath = dep\n\turl = ./dep\n\tignore = all\n');
    r.git('add', '.gitmodules'); pin(1); r.git('commit', '-qm', 'add dep');
    r.git('config', 'diff.ignoreSubmodules', 'all');
    pin(2); r.git('commit', '-qm', 'move dep');
    assert.deepEqual(branchCommits(r.root, 'main').at(-1).files, ['dep']);
  });
});
