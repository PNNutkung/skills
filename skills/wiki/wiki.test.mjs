// Integration tests for init, decline, status and note of wiki.mjs (ADR 0038), in process, on temporary git repos.
//   node --test skills/wiki/wiki.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { TMP, git, put, get, commit, run, ok, refused, fresh, BARE, copy, WIKI, feature, file, NOTE_TITLES, noteBody, notes, noteData, pageText, addPage } from './fixtures/repos.mjs';
import { LIMITS } from './format.mjs';
import { main } from './wiki.mjs';

describe('init, decline and status', () => {
  // Init / happy
  it('should make the wiki and add a section to AGENTS.md when the repo has no wiki', () => {
    const root = copy(BARE);
    const before = get(root, 'AGENTS.md');
    const out = ok(root, 'init');
    assert.equal(out.ok, true);
    assert.ok(out.created.length > 0);
    for (const f of ['docs/wiki/README.md', 'docs/wiki/index.md', 'docs/wiki/log']) assert.equal(existsSync(join(root, f)), true, f);
    const after = get(root, 'AGENTS.md');
    assert.equal(after.startsWith(before), true);
    assert.match(after.slice(before.length), /wiki/i);
    assert.equal(existsSync(join(root, 'CLAUDE.md')), false);
    assert.deepEqual(ok(root, 'check').errors, []);
  });

  // Init / edge
  it('should change nothing when init runs a second time', () => {
    const root = copy(BARE);
    ok(root, 'init');
    const files = ['AGENTS.md', 'docs/wiki/README.md', 'docs/wiki/index.md'];
    const before = files.map(f => get(root, f));
    assert.deepEqual(ok(root, 'init').created, []);
    assert.deepEqual(files.map(f => get(root, f)), before);
  });

  // Init / edge
  it('should add the section to CLAUDE.md when only that file exists', () => {
    const root = copy(BARE);
    rmSync(join(root, 'AGENTS.md'));
    put(root, 'CLAUDE.md', '# Claude\n\nold text\n');
    ok(root, 'init');
    assert.equal(get(root, 'CLAUDE.md').startsWith('# Claude\n\nold text\n'), true);
    assert.match(get(root, 'CLAUDE.md').slice('# Claude\n\nold text\n'.length), /wiki/i);
    assert.equal(existsSync(join(root, 'AGENTS.md')), false);
  });

  // Ask / happy
  it('should save the no in the local git config and take it back when init runs', () => {
    const root = copy(BARE);
    assert.equal(run(root, ['decline']).code, 0);
    assert.equal(git(root, 'config', '--local', '--get', 'skills.wiki').trim(), 'declined');
    assert.equal(git(root, 'status', '--porcelain'), '');
    const status = ok(root, 'status');
    assert.deepEqual([Boolean(status.wiki), status.declined], [false, true]);
    ok(root, 'init');
    const later = ok(root, 'status');
    assert.deepEqual([Boolean(later.wiki), later.declined], [true, false]);
  });

  // Compat / happy
  it('should write no file when status runs in a repo with no wiki', () => {
    const root = copy(BARE);
    const out = ok(root, 'status');
    assert.deepEqual([Boolean(out.wiki), out.declined], [false, false]);
    assert.equal(git(root, 'status', '--porcelain', '--ignored'), '');
  });

  // Compat / fail
  it('should refuse and name init when a command needs a wiki and there is none', () => {
    const root = copy(BARE);
    for (const argv of [['note'], ['index'], ['check'], ['find', 'src/a.js'], ['experiments'], ['confirm', 'ci'], ['page', '--name', 'ci', '--body', file(pageText())]])
      assert.match(refused(run(root, argv)), /\binit\b/, argv.join(' '));
    assert.equal(existsSync(join(root, 'docs')), false);
  });

  // Flags / fail
  it('should exit 2 with the fix when a flag value is not true or false', () => {
    for (const name of ['WIKI_PUSH_GUARD_ENABLED', 'WIKI_PRIVATE_GUARD_ENABLED', 'WIKI_SESSION_HINT_ENABLED'])
      assert.match(refused(run(WIKI, ['status'], { [name]: 'yes' }), 2), new RegExp(`${name}=yes is not valid: use true or false`));
  });

  // Flags / fail
  it('should exit 2 when the folder is no git repo or the command is not known', () => {
    assert.match(refused(run(TMP, ['status']), 2), /is not in a git repo/);
    assert.match(refused(run(WIKI, ['nothing-like-this']), 2), /usage: wiki.mjs init/);
    assert.match(refused(run(WIKI, []), 2), /usage: wiki.mjs init/);
    assert.doesNotMatch(refused(run(WIKI, []), 2), /wiki\.mjs failed/);
  });

  // Flags / fail
  it('should exit 2 when an option or a word does not belong to the command', () => {
    const cases = [['status', '--name', 'x'], ['status', 'extra'], ['find', '-x'], ['check', '--base'], ['confirm', '--base', 'x']];
    for (const argv of cases) assert.match(refused(run(WIKI, argv), 2), /unknown or incomplete option/, argv.join(' '));
    for (const o of ['--lessons', '--nothing']) assert.match(refused(run(feature(), ['note', o, 'a b']), 2), /go with --close/, o);
  });

  // cwd: linked
  // Compat / edge
  it('should work when the folder is reached through a link', () => {
    const root = copy(WIKI);
    const link = fresh('link');
    symlinkSync(root, link);
    const out = run(link, ['page', '--name', 'ci', '--body', file(pageText())]);
    assert.equal(out.code, 0, JSON.stringify(out.out));
    assert.equal(existsSync(join(root, 'docs/wiki/ci.md')), true);
  });
});

describe('note', () => {
  // Note / fail
  it('should give the template when there is no note and no body', () => {
    const root = feature();
    const out = run(root, ['note']);
    refused(out);
    for (const t of NOTE_TITLES) assert.ok(out.out.template.includes(t), t);
    assert.deepEqual(notes(root), []);
  });

  // Note / happy
  it('should write one note with the front matter of the branch when a body is given', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody('ทำงาน goal')));
    assert.match(notes(root)[0], /^2026-03-04-feat--x\.md$/);
    const { data, body } = noteData(root);
    assert.deepEqual([data.type, data.branch, data.state], ['note', 'feat/x', 'open']);
    assert.match(data.written, /^2026-03-04T12:00/);
    assert.equal(git(root, 'rev-parse', 'HEAD').startsWith(data.commit), true);
    assert.ok(data.code);
    assert.ok(body.includes('ทำงาน goal'));
    const { note } = ok(root, 'status');
    assert.deepEqual([note.state, note.fresh], ['open', true]);
  });

  // Note / edge
  it('should replace the note when it is written again on a later day', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody('first goal')));
    const r = run(root, ['note', '--body', file(noteBody('second goal'))], {}, new Date('2026-03-09T12:00:00Z'));
    assert.equal(r.code, 0, JSON.stringify(r.out));
    const { body } = noteData(root);
    assert.ok(body.includes('second goal'));
    assert.equal(body.includes('first goal'), false);
  });

  // Note / edge
  it('should stamp the text that is there when no body is given after a code change', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody('keep me')), '--close', '--nothing', 'only a rename');
    const before = noteData(root);
    put(root, 'src/c.js', 'c\n');
    commit(root, 'more');
    assert.equal(ok(root, 'status').note.fresh, false);
    ok(root, 'note');
    const now = noteData(root);
    assert.equal(ok(root, 'status').note.fresh, true);
    assert.equal(now.body.trim(), before.body.trim());
    assert.deepEqual([now.data.state, now.data.lessons], [before.data.state, before.data.lessons]);
    assert.notEqual(now.data.code, before.data.code);
  });

  // Note / happy
  it('should close the note with its lessons when the lesson pages exist, and open it again on a new body', () => {
    const root = feature();
    addPage(root, 'ci');
    addPage(root, 'verify');
    ok(root, 'note', '--body', file(noteBody()), '--close', '--lessons', 'ci.md,verify.md');
    const { data } = noteData(root);
    assert.notEqual(data.state, 'open');
    assert.deepEqual(data.lessons.map(l => l.replace(/\.md$/, '')), ['ci', 'verify']);
    ok(root, 'note', '--body', file(noteBody('again')));
    assert.equal(noteData(root).data.state, 'open');
  });

  // Gate / fail
  it('should refuse to close when a lesson page is not there or the reason is one word', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody()));
    for (const extra of [['--close', '--lessons', 'nope.md'], ['--close', '--nothing', 'nothing'], ['--close', '--nothing', '   ']])
      refused(run(root, ['note', ...extra]));
    const bare = run(root, ['note', '--close']);
    assert.notEqual(bare.code, 0);
    assert.equal(bare.out.ok, false);
    assert.equal(noteData(root).data.state, 'open');
  });

  // Gate / edge
  it('should close the note when the reason has two words', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody()), '--close', '--nothing', 'typo fix');
    assert.notEqual(noteData(root).data.state, 'open');
  });

  // Note / fail
  it('should write nothing when a section is missing or the note is over the limit', () => {
    const root = feature();
    assert.match(refused(run(root, ['note', '--body', file(noteBody('x', NOTE_TITLES.slice(1)))])), /Goal/);
    assert.match(refused(run(root, ['note', '--body', file(noteBody('y'.repeat(LIMITS.note)))])), new RegExp(String(LIMITS.note)));
    assert.deepEqual(notes(root), []);
  });

  // Private / fail
  it('should write nothing and not print the value when the note text is private', () => {
    const root = feature();
    const value = 'gh' + 'p_' + 'a1'.repeat(18);
    const printed = refused(run(root, ['note', '--body', file(noteBody(value))]));
    assert.equal(printed.includes(value), false);
    assert.match(printed, /key or token/);
    assert.deepEqual(notes(root), []);
  });

  // Note / fail
  it('should refuse when the branch is the default branch', () => {
    const root = copy(WIKI);
    refused(run(root, ['note', '--body', file(noteBody())]));
    assert.deepEqual(notes(root), []);
  });

  // Same / edge
  it('should make a new file and leave the old one when a note of this branch name is on the default branch', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody('old work')));
    commit(root, 'note');
    git(root, 'checkout', '-q', 'main');
    git(root, 'merge', '-q', '--ff-only', 'feat/x');
    git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    git(root, 'branch', '-qD', 'feat/x');
    git(root, 'checkout', '-qb', 'feat/x');
    const old = notes(root)[0];
    const oldText = get(root, `docs/wiki/log/${old}`);
    ok(root, 'note', '--body', file(noteBody('new work')));
    assert.equal(notes(root).length, 2);
    assert.equal(get(root, `docs/wiki/log/${old}`), oldText);
    const added = notes(root).find(n => n !== old);
    assert.match(added, /-2\.md$/);
    assert.ok(get(root, `docs/wiki/log/${added}`).includes('new work'));
  });

  // Same / happy
  it('should merge with no conflict when two branches each write a note', () => {
    const root = feature();
    ok(root, 'note', '--body', file(noteBody('from x')));
    commit(root, 'note x');
    git(root, 'checkout', '-qb', 'feat/y', 'main');
    put(root, 'src/y.js', 'y\n');
    commit(root, 'work y');
    ok(root, 'note', '--body', file(noteBody('from y')));
    commit(root, 'note y');
    git(root, 'merge', '-q', '--no-edit', 'feat/x');
    assert.equal(notes(root).length, 2);
  });
});
