// Integration tests for page, index, find, confirm, experiments and check of wiki.mjs (ADR 0038), in process, on temporary git repos.
//   node --test skills/wiki/wiki.pages.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { TMP, git, put, get, commit, run, ok, refused, fresh, copy, WIKI, feature, file, pageText, addPage, kindsOf } from './fixtures/repos.mjs';
import { LIMITS, parsePage } from './format.mjs';
import { main } from './wiki.mjs';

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
    addPage(root, '9-lives');
    assert.equal(existsSync(join(root, 'docs/wiki/9-lives.md')), true);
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
    appendFileSync(join(root, 'docs/wiki/index.md'), 'old line\n');
    const r = run(root, ['check']);
    refused(r);
    assert.deepEqual(r.out.errors.map(e => [e.kind, e.file, e.line]), [['index', 'docs/wiki/index.md', 1]]);
  });

  // Index / edge
  it('should pass check when git gave the index CRLF line ends', () => {
    const root = feature();
    addPage(root);
    put(root, 'docs/wiki/index.md', get(root, 'docs/wiki/index.md').replaceAll('\n', '\r\n'));
    assert.deepEqual(ok(root, 'check').errors, []);
  });

  // Sources / fail
  it('should call a link dead when it leaves the repo or names an ignored file, and take a folder', () => {
    const root = feature();
    put(root, '.gitignore', 'local.txt\n'); put(root, 'local.txt', 'x\n'); put(TMP, 'outside.txt', 'x\n');
    for (const link of ['[a](../../local.txt)', '[a](../../../outside.txt)']) assert.match(refused(run(root, ['page', '--name', 'ci', '--body', file(pageText({ link }))])), /link/, link);
    addPage(root, 'ci', { link: '[a](../../src/) in [repo](../../)' });
  });

  // Private / edge
  it('should warn when a file has no place in the wiki and still look for private text in it', () => {
    const root = feature();
    put(root, 'docs/wiki/log/old/x.md', 'plain\n');
    assert.deepEqual(ok(root, 'check').warnings.map(w => [w.kind, w.file]), [['place', 'docs/wiki/log/old/x.md']]);
    put(root, 'docs/wiki/data.json', ['jane', 'corp.io'].join('@'));
    assert.deepEqual(run(root, ['check']).out.errors.map(e => [e.kind, e.file]), [['private', 'docs/wiki/data.json']]);
  });

  // Topic / fail
  it('should name the page when it has no type or cannot be read', () => {
    const root = feature();
    put(root, 'docs/wiki/loose.md', 'text\n');
    symlinkSync('/none', join(root, 'docs/wiki/gone.md'));
    const errors = run(root, ['check']).out.errors;
    for (const f of ['loose', 'gone']) assert.ok(errors.some(e => e.file === `docs/wiki/${f}.md` && /"type" must be topic/.test(e.message)), f);
  });

  // Find / edge
  it('should find the page when the file is absolute, through a link or not there yet', () => {
    const root = feature(), link = fresh('find link');
    addPage(root);
    symlinkSync(root, link);
    for (const f of [join(root, 'src/a.js'), join(link, 'src/a.js'), join(link, 'src/new/z.js'), './src/a.js']) assert.equal(ok(root, 'find', f).pages.length, 1, f);
    assert.equal(run(join(root, 'src'), ['find', 'a.js']).out.pages.length, 1);
    assert.equal(ok(root, 'find', '/etc/none').pages.length, 0);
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
    assert.equal(r.out.errors[0].line, 1);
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
