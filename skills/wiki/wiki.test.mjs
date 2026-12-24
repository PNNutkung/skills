// Integration tests for wiki.mjs main() (ADR 0038), in process, on temporary git repos with a bare origin.
//   node --test skills/wiki/wiki.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { LIMITS, parsePage } from './format.mjs';
import { main } from './wiki.mjs';

const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'wiki main ')));
after(() => rmSync(TMP, { recursive: true, force: true }));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const put = (root, file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
const get = (root, file) => readFileSync(join(root, file), 'utf8');
const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-qm', message); };
const NOW = new Date('2026-03-04T12:00:00Z');
const run = (root, argv, env = {}, now = NOW) => main(argv, { cwd: root, env, now });
const ok = (root, ...argv) => { const r = run(root, argv); assert.equal(r.code, 0, `${argv}: ${JSON.stringify(r.out)}`); return r.out; };
const refused = (r, code = 1) => { assert.equal(r.code, code, JSON.stringify(r.out)); assert.equal(r.out.ok, false); assert.ok(r.out.errors.length > 0); return JSON.stringify(r.out); };

// templates: a repo pushed to a bare origin, without and with a wiki
const ORIGIN = join(TMP, 'origin.git');
const BARE = join(TMP, 'no wiki');
git(TMP, 'init', '-q', '--bare', '-b', 'main', ORIGIN);
git(TMP, 'init', '-q', '-b', 'main', BARE);
appendFileSync(join(BARE, '.git/config'), '[user]\n\tname = Dev\n\temail = dev@example.com\n[commit]\n\tgpgsign = false\n');
put(BARE, 'src/a.js', 'a\n');
put(BARE, 'AGENTS.md', '# Agents\n\nKeep this text. ข้อความ\n');
commit(BARE, 'base');
git(BARE, 'remote', 'add', 'origin', ORIGIN);
git(BARE, 'push', '-q', 'origin', 'main');
git(BARE, 'remote', 'set-head', 'origin', 'main');
let count = 0;
const copy = from => { const root = join(TMP, `r ${++count}`); cpSync(from, root, { recursive: true }); return root; };
const WIKI = copy(BARE);
ok(WIKI, 'init');
commit(WIKI, 'wiki');
git(WIKI, 'update-ref', 'refs/remotes/origin/main', 'HEAD'); // as if the wiki were merged on the default branch

const FEATURE = copy(WIKI);
git(FEATURE, 'checkout', '-qb', 'feat/x');
put(FEATURE, 'src/b.js', 'b\n');
commit(FEATURE, 'work');
const feature = () => copy(FEATURE);
const file = text => { const path = join(TMP, `body ${++count}.md`); writeFileSync(path, text); return path; };
const NOTE_TITLES = ['Goal', 'Done', 'Tried, and it failed', 'Left, and the next step', 'Skills to use'];
const noteBody = (first = 'x', titles = NOTE_TITLES) => titles.map((t, i) => `## ${t}\n\n${i === 0 ? first : 'x'}\n`).join('\n');
const notes = root => readdirSync(join(root, 'docs/wiki/log')).filter(n => n.endsWith('.md')).sort();
const noteData = root => { assert.equal(notes(root).length, 1); return parsePage(get(root, `docs/wiki/log/${notes(root)[0]}`)); };
const pageText = ({ title = 'CI', summary = 'how CI runs', covers = '["src/**"]', link = '[a](../../src/a.js)', extra = '' } = {}) =>
  `---\ntitle: ${title}\nsummary: ${summary}\ncovers: ${covers}\n---\n## How it works now\n\nIt runs, see ${link}.${extra}\n\n## Tried, and it failed\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n`;
const addPage = (root, name = 'ci', options) => ok(root, 'page', '--name', name, '--body', file(pageText(options)));
const kindsOf = list => list.map(f => f.kind);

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
    refused(run(TMP, ['status']), 2);
    refused(run(WIKI, ['nothing-like-this']), 2);
    refused(run(WIKI, []), 2);
  });

  // cwd: linked
  // Compat / edge
  it('should work when the folder is reached through a link', () => {
    const root = copy(WIKI);
    const link = join(TMP, `link ${++count}`);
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
    assert.match(notes(root)[0], /^2026-03-04-feat.x\.md$/);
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

describe('page, index, find, confirm and check', () => {
  // Topic / happy
  it('should write the topic page with its stamp and the index when the body is complete', () => {
    const root = feature();
    addPage(root);
    const { data } = parsePage(get(root, 'docs/wiki/ci.md'));
    assert.deepEqual([data.type, data.title, data.summary, data.covers], ['topic', 'CI', 'how CI runs', ['src/**']]);
    assert.equal(git(root, 'rev-parse', 'HEAD').startsWith(data.checked), true);
    assert.ok(data.hash);
    assert.match(get(root, 'docs/wiki/index.md'), /\]\((\.\/)?ci\.md\)/);
    assert.deepEqual(ok(root, 'check').errors, []);
  });

  // Topic / edge
  it('should write the same page when the name ends in .md', () => {
    const root = feature();
    addPage(root, 'ci.md');
    assert.equal(existsSync(join(root, 'docs/wiki/ci.md')), true);
    assert.equal(existsSync(join(root, 'docs/wiki/ci.md.md')), false);
  });

  // Topic / fail
  it('should write nothing when the name is not valid', () => {
    const root = feature();
    const index = get(root, 'docs/wiki/index.md');
    for (const name of ['index', 'readme', 'index.md', 'CI', '-x', '.x', '../x', 'a/b', 'a b']) {
      const r = run(root, ['page', '--name', name, '--body', file(pageText())]);
      assert.notEqual(r.code, 0, name);
      assert.equal(r.out.ok, false, name);
    }
    assert.equal(get(root, 'docs/wiki/index.md'), index);
    assert.equal(git(root, 'status', '--porcelain'), '');
  });

  // Topic / fail
  it('should write nothing when the page has a lint error or covers that match no file', () => {
    const root = feature();
    const value = 'gh' + 'p_' + 'a1'.repeat(18);
    const bad = [pageText({ link: 'no link' }), pageText({ link: '[g](../../src/gone.js)' }), pageText({ covers: '["nothing/**"]' }), pageText({ extra: ` ${value}` }),
      pageText({ summary: '""' }), pageText({ extra: `\n\nLong [a](../../src/a.js) ${'y'.repeat(LIMITS.page)}` })];
    for (const text of bad) assert.equal(refused(run(root, ['page', '--name', 'ci', '--body', file(text)])).includes(value), false);
    assert.equal(git(root, 'status', '--porcelain'), '');
  });

  // Exper / happy
  it('should add an experiment with its index line and list it when the type is experiment', () => {
    const root = feature();
    const body = '---\ntype: experiment\ndate: 2026-03-04\nskill: wiki\nkind: k\ncase: c\ncommit: abc1234\npr: "1"\nverdict: better\nreasons: ["r"]\npractice: p\nhidden: h\ncostUsd: 2.5\n---\nPassed in round 1.\n';
    ok(root, 'page', '--name', 'try-1', '--body', file(body));
    assert.equal(parsePage(get(root, 'docs/wiki/experiments/try-1.md')).data.id, 'try-1');
    assert.match(get(root, 'docs/wiki/index.md'), /\]\((\.\/)?experiments\/try-1\.md\)/);
    const list = ok(root, 'experiments', '--skill', 'wiki');
    assert.deepEqual(list.map(e => [e.id, e.costUsd]), [['try-1', 2.5]]);
    assert.deepEqual(ok(root, 'experiments', '--skill', 'other'), []);
  });

  // Index / happy
  it('should fix an index with a conflict and give the same bytes when index runs', () => {
    const root = feature();
    addPage(root);
    const good = get(root, 'docs/wiki/index.md');
    put(root, 'docs/wiki/index.md', `<<<<<<< HEAD\n${good}=======\nother\n>>>>>>> x\n`);
    assert.equal(run(root, ['check']).code, 1);
    ok(root, 'index');
    assert.equal(get(root, 'docs/wiki/index.md'), good);
  });

  // Index / fail
  it('should fail check when the index is not up to date', () => {
    const root = feature();
    addPage(root);
    put(root, 'docs/wiki/index.md', '# old index\n');
    const r = run(root, ['check']);
    refused(r);
    assert.match(JSON.stringify(r.out.errors), /index\.md/);
  });

  // Find / happy
  it('should give only the pages whose covers match when find names files', () => {
    const root = feature();
    addPage(root, 'ci', { covers: '["src/a.js"]' });
    addPage(root, 'other', { covers: '["src/b.js"]' });
    const out = JSON.stringify(ok(root, 'find', 'src/a.js'));
    assert.match(out, /ci\.md/);
    assert.doesNotMatch(out, /other\.md/);
    assert.doesNotMatch(JSON.stringify(ok(root, 'find', 'none/z.js')), /(ci|other)\.md/);
    assert.match(JSON.stringify(ok(root, 'find', 'none/z.js', 'src/b.js')), /other\.md/);
  });

  // Old / fail
  it('should give an old error when the branch changed a covered file, and none after confirm', () => {
    const root = feature();
    addPage(root);
    commit(root, 'page');
    put(root, 'src/a.js', 'changed\n');
    commit(root, 'change');
    const r = run(root, ['check']);
    refused(r);
    assert.deepEqual(kindsOf(r.out.errors), ['old']);
    assert.match(r.out.errors[0].file, /ci\.md$/);
    ok(root, 'confirm', 'ci');
    const out = ok(root, 'check');
    assert.deepEqual([out.errors, out.warnings], [[], []]);
  });

  // Old / edge
  it('should give only a warning when the page is old for a change on the default branch', () => {
    const root = copy(WIKI);
    addPage(root);
    commit(root, 'page');
    put(root, 'src/a.js', 'changed on main\n');
    commit(root, 'other PR');
    git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    git(root, 'checkout', '-qb', 'feat/z');
    const out = ok(root, 'check');
    assert.deepEqual(out.errors, []);
    assert.deepEqual(kindsOf(out.warnings), ['old']);
    assert.equal(ok(root, 'status').old.length, 1);
  });

  // Old / edge
  it('should give an old error when --base names the commit before the change', () => {
    const root = copy(WIKI);
    addPage(root);
    commit(root, 'page');
    const base = git(root, 'rev-parse', 'HEAD').trim();
    put(root, 'src/a.js', 'changed\n');
    commit(root, 'change');
    git(root, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
    const r = run(root, ['check', '--base', base]);
    refused(r);
    assert.deepEqual(kindsOf(r.out.errors), ['old']);
  });

  // Same / fail
  it('should give a git conflict and fail check when two branches change one topic page', () => {
    const root = feature();
    addPage(root);
    commit(root, 'page');
    git(root, 'checkout', '-qb', 'feat/y');
    addPage(root, 'ci', { summary: 'from y' });
    commit(root, 'y');
    git(root, 'checkout', '-q', 'feat/x');
    addPage(root, 'ci', { summary: 'from x' });
    commit(root, 'x');
    assert.throws(() => git(root, 'merge', '--no-edit', 'feat/y'));
    const r = run(root, ['check']);
    refused(r);
    assert.ok(r.out.errors.some(e => e.kind === 'conflict' && /ci\.md$/.test(e.file)));
  });

  // Private / fail
  it('should report private text with file and line and no value when check reads the wiki', () => {
    const root = feature();
    const value = 'gh' + 'p_' + 'a1'.repeat(18);
    put(root, 'docs/wiki/README.md', `rules\n${value}\n`);
    const r = run(root, ['check']);
    const printed = refused(r);
    assert.deepEqual(r.out.errors.map(e => [e.kind, e.file, e.line]), [['private', 'docs/wiki/README.md', 2]]);
    assert.equal(printed.includes(value), false);
  });
});
