// Integration tests for repo.mjs (ADR 0038) on temporary git repos: product files, the wiki root, the note of a branch and the experiments.
//   node --test skills/wiki/repo.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { diskTree, experiments, filesOf, findWiki, isProduct, noteState } from './repo.mjs';
import { main } from './wiki.mjs';

const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'wiki repo ')));
after(() => rmSync(TMP, { recursive: true, force: true }));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const put = (root, file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
const config = root => appendFileSync(join(root, '.git/config'), '[user]\n\tname = Dev\n\temail = dev@example.com\n[commit]\n\tgpgsign = false\n');
const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-qm', message); };

// one template: a repo with a wiki folder and one product file, on main
const TEMPLATE = join(TMP, 'template');
mkdirSync(TEMPLATE);
git(TEMPLATE, 'init', '-q', '-b', 'main');
config(TEMPLATE);
put(TEMPLATE, 'src/a.js', 'a\n');
put(TEMPLATE, 'docs/wiki/index.md', '# Index\n');
commit(TEMPLATE, 'base');
let count = 0;
const repo = () => { const root = join(TMP, `r ${++count}`); cpSync(TEMPLATE, root, { recursive: true }); return root; };

const NOTE_BODY = ['Goal', 'Done', 'Tried, and it failed', 'Left, and the next step', 'Skills to use'].map(t => `## ${t}\n\nx\n`).join('\n');
const writeNote = root => {
  const body = join(TMP, `body${++count}.md`);
  writeFileSync(body, NOTE_BODY);
  const r = main(['note', '--body', body], { cwd: root, env: {}, now: new Date('2026-03-04T12:00:00Z') });
  assert.equal(r.code, 0, JSON.stringify(r.out));
};

describe('isProduct', () => {
  // Push / happy
  it('should say product when a file is outside docs and is no readme file', () => {
    for (const p of ['src/a.js', 'skills/wiki/SKILL.md', 'package.json', 'hooks/x.mjs', 'docsite/a.js']) assert.equal(isProduct(p), true, p);
  });

  // Push / edge
  it('should say not product when a file is in docs or is a readme, changelog, license or agent file', () => {
    for (const p of ['docs/a.md', 'docs/wiki/log/x.md', 'docs/verify/x.js', 'README.md', 'CHANGELOG.md', 'LICENSE', 'AGENTS.md', 'CLAUDE.md']) assert.equal(isProduct(p), false, p);
  });
});

describe('findWiki', () => {
  // Compat / happy
  it('should give the repo root when the folder is inside a repo with a wiki', () => {
    const root = repo();
    assert.equal(findWiki(root), root);
    assert.equal(findWiki(join(root, 'src')), root);
  });

  // Compat / edge
  it('should give the real root when the folder is reached through a link', () => {
    const root = repo();
    const link = join(TMP, `link${++count}`);
    symlinkSync(root, link);
    assert.equal(findWiki(join(link, 'src')), root);
  });

  // Compat / fail
  it('should give null when there is no wiki or no git repo', () => {
    const root = repo();
    rmSync(join(root, 'docs/wiki'), { recursive: true });
    assert.equal(findWiki(root), null);
    const plain = resolve(TMP, `plain${++count}`);
    put(plain, 'docs/wiki/index.md', 'x\n');
    assert.equal(findWiki(plain), null);
  });
});

describe('noteState', () => {
  // Note / fail
  it('should give null when the branch has no note', () => {
    const root = repo();
    git(root, 'checkout', '-qb', 'feat/x');
    assert.equal(noteState(root, { branch: 'feat/x' }), null);
  });

  // Note / happy
  it('should give the file, the state and fresh, and committed only when the note is committed', () => {
    const root = repo();
    git(root, 'checkout', '-qb', 'feat/x');
    put(root, 'src/b.js', 'b\n');
    commit(root, 'work');
    writeNote(root);
    const before = noteState(root, { branch: 'feat/x' });
    assert.match(before.file, /docs\/wiki\/log\/2026-03-04-feat.x\.md$/);
    assert.deepEqual([before.state, before.fresh, before.committed], ['open', true, false]);
    commit(root, 'note');
    const afterwards = noteState(root, { branch: 'feat/x' });
    assert.deepEqual([afterwards.fresh, afterwards.committed], [true, true]);
    assert.equal(noteState(root, { branch: 'feat/other' }), null);
  });

  // Push / edge
  it('should stay fresh when only docs change and become old when product code changes', () => {
    const root = repo();
    git(root, 'checkout', '-qb', 'feat/x');
    put(root, 'src/b.js', 'b\n');
    commit(root, 'work');
    writeNote(root);
    put(root, 'docs/other.md', 'd\n');
    put(root, 'README.md', 'r\n');
    commit(root, 'docs');
    assert.equal(noteState(root, { branch: 'feat/x' }).fresh, true);
    put(root, 'src/b.js', 'b2\n');
    commit(root, 'more work');
    assert.equal(noteState(root, { branch: 'feat/x' }).fresh, false);
  });

  // Note / edge
  it('should stay fresh when main brings in other files after the note', () => {
    const root = repo();
    git(root, 'checkout', '-qb', 'feat/x');
    put(root, 'src/b.js', 'b\n');
    commit(root, 'work');
    writeNote(root);
    commit(root, 'note');
    git(root, 'checkout', '-q', 'main');
    put(root, 'src/from-main.js', 'm\n');
    commit(root, 'main moves');
    git(root, 'checkout', '-q', 'feat/x');
    git(root, 'merge', '-q', '--no-edit', 'main');
    assert.equal(noteState(root, { branch: 'feat/x' }).fresh, true);
  });
});

describe('experiments', () => {
  const page = (id, date, skill, costUsd) => `---\ntype: experiment\nid: ${id}\ndate: ${date}\nskill: ${skill}\nkind: k\ncase: c\ncommit: abc1234\npr: "1"\nverdict: v\nreasons: ["r"]\npractice: p\nhidden: h\ncostUsd: ${costUsd}\n---\nRound 1.\n`;
  const root = repo();
  put(root, 'docs/wiki/experiments/a.md', page('a', '2026-01-02', 'wiki', '1.25'));
  put(root, 'docs/wiki/experiments/b.md', page('b', '2026-03-01', 'verify', '0'));
  put(root, 'docs/wiki/experiments/c.md', page('c', '2026-02-10', 'wiki', '10'));

  // Exper / happy
  it('should give each experiment newest first with the cost as a number when no skill is named', () => {
    const list = experiments(root);
    assert.deepEqual(list.map(e => [e.id, e.date, e.skill, e.costUsd]), [['b', '2026-03-01', 'verify', 0], ['c', '2026-02-10', 'wiki', 10], ['a', '2026-01-02', 'wiki', 1.25]]);
    assert.match(list[0].file, /experiments\/b\.md$/);
    assert.deepEqual(list[0].reasons, ['r']);
  });

  // Exper / edge
  it('should give only the experiments of a skill when the skill is named', () => {
    assert.deepEqual(experiments(root, 'wiki').map(e => e.id), ['c', 'a']);
    assert.deepEqual(experiments(root, 'none'), []);
  });

  // Exper / fail
  it('should give an empty list when the wiki has no experiments', () => {
    assert.deepEqual(experiments(repo()), []);
  });
});

// Old / edge
it('should see an edit when it has the size and the second of the last commit', () => {
  const root = mkdtempSync(join(tmpdir(), 'wiki-racy-'));
  try {
    const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    git('init', '-q', '-b', 'main');
    git('config', 'core.checkStat', 'minimal'); git('config', 'core.trustctime', 'false');
    // the file and the index have one time, as when git add and the edit fall in one tick of the clock
    const write = text => { writeFileSync(join(root, 'a.js'), text); utimesSync(join(root, 'a.js'), 1_700_000_000, 1_700_000_000); };
    write('1\n');
    git('add', '-A');
    write('2\n');
    utimesSync(join(root, '.git', 'index'), 1_700_000_000, 1_700_000_000);
    assert.deepEqual(filesOf(root, diskTree(root)), [{ path: 'a.js', sha: '0cfbf08886fca9a91cb753ec8734c84fcbe52c9f' }]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
