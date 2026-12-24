// Integration tests for wiki.mjs (ADR 0038) in repos that are not as init makes them, and for the note that closes the work.
//   node --test skills/wiki/wiki.repos.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, renameSync, rmSync, symlinkSync, truncateSync } from 'node:fs';
import { join } from 'node:path';
import { TMP, git, put, get, commit, run, ok, refused, BARE, fresh, copy, WIKI, feature, file, noteBody } from './fixtures/repos.mjs';
import { parsePage } from './format.mjs';
import { codeHash, diskFiles, pushProblem, unpushedWiki } from './repo.mjs';

describe('repos that git or the user made in another way', () => {
  // Init / fail
  it('should refuse init and change nothing when docs/wiki has an index that others wrote', () => {
    const root = copy(BARE);
    put(root, 'docs/wiki/index.md', '# Our wiki\n');
    assert.match(refused(run(root, ['init'])), /is not made by this tool/);
    assert.equal(get(root, 'docs/wiki/index.md'), '# Our wiki\n');
    assert.equal(ok(root, 'status').wiki, false);
  });

  // Compat / edge
  it('should see the wiki when the path of the repo has a dollar sign', () => {
    const root = fresh('a$b');
    renameSync(copy(WIKI), root);
    assert.equal(ok(root, 'status').wiki, true);
    assert.equal(ok(root, 'check').ok, true);
  });

  // Ask / edge
  it('should see no wiki when the user declines one that is there, and see it again after init', () => {
    const root = copy(WIKI);
    ok(root, 'decline');
    assert.deepEqual([ok(root, 'status').wiki, ok(root, 'status').declined], [false, true]);
    assert.deepEqual(ok(root, 'init').created, []);
    assert.equal(ok(root, 'status').wiki, true);
  });

  // Compat / edge
  it('should write the note when the repo holds a nested repo, mixed line ends and a link to nowhere', () => {
    const root = feature();
    mkdirSync(join(root, 'nested'));
    git(join(root, 'nested'), 'init', '-q');
    git(root, 'config', 'core.autocrlf', 'true'); git(root, 'config', 'core.safecrlf', 'true');
    put(root, 'mixed.txt', 'a\r\nb\n');
    symlinkSync('/none', join(root, 'gone'));
    ok(root, 'note', '--body', file(noteBody()));
    assert.equal(ok(root, 'status').note.fresh, true);
  });

  // Compat / edge
  it('should see a new, a removed and a linked file as a change when none is in a commit', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody()));
    commit(root, 'note');
    const steps = [() => put(root, 'new file.js', 'x\n'), () => rmSync(join(root, 'src/b.js')), () => symlinkSync('src/a.js', join(root, 'link.js'))];
    for (const step of steps) {
      ok(root, 'note');
      commit(root, 'stamp');
      const old = parsePage(get(root, ok(root, 'status').note.file)).data.code;
      step();
      ok(root, 'note');
      assert.notEqual(parsePage(get(root, ok(root, 'status').note.file)).data.code, old);
    }
  });

  // Compat / fail
  it('should exit 2 with the message of the system when a file is where a folder must be', () => {
    const root = copy(BARE);
    put(root, 'docs', 'a file\n');
    assert.match(refused(run(root, ['init']), 2), /wiki\.mjs failed: /);
  });

  // Note / edge
  it('should work when the repo has no commit yet', () => {
    const root = fresh('r');
    git(TMP, 'init', '-q', '-b', 'feat/x', root);
    ok(root, 'init');
    ok(root, 'note', '--body', file(noteBody()));
    assert.deepEqual(ok(root, 'status').note.committed, false);
  });
});

describe('closing with lessons', () => {
  // Note / fail
  it('should refuse a page that holds no lesson when the note is closed with it', () => {
    const root = feature();
    for (const page of ['index', 'README', 'none']) assert.match(refused(run(root, ['note', '--body', file(noteBody()), '--close', '--lessons', page])), /is not a topic or experiment page/, page);
    assert.match(refused(run(root, ['note', '--body', file(noteBody()), '--close', '--lessons', ' , '])), /name a page/);
  });

  // Note / fail
  it('should refuse the note when a section has no text', () => {
    const root = feature();
    for (const text of ['', '- ...', '-']) assert.match(refused(run(root, ['note', '--body', file(noteBody(text))])), /Goal.*has no text/, text);
  });
});

describe('a call that names something that is not there', () => {
  // Topic / fail
  it('should say what is wrong and write nothing when a file, a page, a name or a ref is not there', () => {
    const root = feature();
    const cases = [
      [['note', '--body', 'none.md'], 2, /--body none\.md: cannot read it \(ENOENT\)/], [['page', '--body', 'x'], 2, /give --name NAME/], [['page', '--name', 'ci'], 2, /give --body FILE/],
      [['find'], 2, /name the files/], [['confirm'], 2, /name the pages/], [['confirm', 'none'], 1, /docs\/wiki\/none\.md is not a topic page/], [['check', '--base', 'none'], 2, /--base none: git does not know it/],
      [['page', '--name', 'ci', '--body', file('text\n')], 1, /title/],
    ];
    for (const [argv, code, why] of cases) assert.match(refused(run(root, argv), code), why, argv.join(' '));
    assert.equal(git(root, 'status', '--porcelain'), '');
  });

  // Note / fail
  it('should refuse a note when no branch is checked out', () => {
    const root = feature();
    git(root, 'checkout', '-q', '--detach');
    assert.match(refused(run(root, ['note', '--body', file(noteBody())])), /no branch is checked out/);
  });

  // Same / edge
  it('should take a free file name when another branch has the same one', () => {
    const root = feature();
    const first = ok(root, 'note', '--body', file(noteBody())).file;
    git(root, 'checkout', '-qb', 'feat--x');
    assert.equal(ok(root, 'note', '--body', file(noteBody())).file, first.replace('.md', '-2.md'));
    const names = ['งาน/หนึ่ง', 'งาน/สอง'].map(b => { git(root, 'checkout', '-qb', b); return ok(root, 'note', '--body', file(noteBody())).file; });
    assert.deepEqual(names, ['งาน--หนึ่ง', 'งาน--สอง'].map(n => `docs/wiki/log/2026-03-04-${n}.md`));
  });
});

describe('what a push sends, and what is on disk', () => {
  // Push / edge
  it('should name no problem when the pushed name is a remote branch or is not known, and one for the branch', () => {
    const root = feature();
    assert.deepEqual(pushProblem(root), { name: 'feat/x', why: 'missing' });
    git(root, 'update-ref', 'refs/remotes/origin/other', 'HEAD');
    for (const rev of ['origin/other', 'no-such-name']) assert.equal(pushProblem(root, rev), null, rev);
  });

  // Private / happy
  it('should give the whole text of each wiki file when its commit is not on a remote', () => {
    const root = feature();
    const texts = { 'docs/wiki/one.md': 'first line\nท้าย\n', 'docs/wiki/two.md': '\nx', 'docs/wiki/zero.md': '' };
    for (const [path, text] of Object.entries(texts)) put(root, path, text);
    commit(root, 'texts');
    const found = unpushedWiki(root).filter(f => f.file in texts);
    assert.deepEqual(Object.fromEntries(found.map(f => [f.file, f.text])), texts);
  });

  // Push / edge
  it('should leave out a file when it is over 50 MB', () => {
    const root = feature();
    for (const [path, size] of [['at.bin', 50_000_000], ['over.bin', 50_000_001]]) { put(root, path, ''); truncateSync(join(root, path), size); }
    assert.deepEqual(diskFiles(root).map(f => f.path).filter(p => p.endsWith('.bin')), ['at.bin']);
  });

  // Push / happy
  it('should give 12 hex digits when it makes a hash of the code', () => {
    assert.match(codeHash([], [{ path: 'a.js', sha: '1' }]), /^[0-9a-f]{12}$/);
  });
});
