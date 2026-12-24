// End to end (ADR 0038): the wiki.mjs command line as a process, with every flag unset, on a temporary repo with a bare origin.
// flags: defaults
//   node --test skills/wiki/wiki.e2e.test.mjs
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./wiki.mjs', import.meta.url));
const ENV = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('WIKI_')));
const TMP = mkdtempSync(join(tmpdir(), 'wiki e2e '));
after(() => rmSync(TMP, { recursive: true, force: true }));
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// { code, out, lines } of one CLI run
function cli(cwd, args, env = ENV) {
  let code = 0, stdout;
  try {
    stdout = execFileSync(process.execPath, [CLI, ...args], { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (error) {
    ({ status: code, stdout } = error);
  }
  return { code, out: JSON.parse(stdout), lines: stdout.trimEnd().split('\n').length };
}

const repo = name => {
  const root = join(TMP, name);
  git(TMP, 'init', '-q', '--bare', '-b', 'main', `${root}.git`);
  git(TMP, 'init', '-q', '-b', 'main', root);
  appendFileSync(join(root, '.git/config'), '[user]\n\tname = Dev\n\temail = dev@example.com\n[commit]\n\tgpgsign = false\n');
  mkdirSync(join(root, 'src'));
  writeFileSync(join(root, 'src/a.js'), 'a\n');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'base');
  git(root, 'remote', 'add', 'origin', `${root}.git`);
  git(root, 'push', '-q', 'origin', 'main');
  return root;
};

// Skill / happy
test('should init, write a page and a closed note and pass check when every flag is unset', () => {
  const root = repo('work repo');
  const run = (...args) => {
    const r = cli(root, args);
    assert.equal(r.code, 0, `${args}: ${JSON.stringify(r.out)}`);
    assert.equal(r.lines, 1);
    return r.out;
  };
  assert.equal(run('init').ok, true);
  git(root, 'checkout', '-qb', 'feat/x');
  const page = join(TMP, 'page.md');
  writeFileSync(page, '---\ntitle: A\nsummary: the a file\ncovers: ["src/**"]\n---\n## How it works now\n\nSee [a](../../src/a.js).\n\n## Tried, and it failed\n\nNone.\n\n## Traps\n\nNone.\n\n## Open work\n\nNone.\n');
  assert.equal(run('page', '--name', 'a', '--body', page).ok, true);
  const note = join(TMP, 'note.md');
  writeFileSync(note, ['Goal', 'Done', 'Tried, and it failed', 'Left, and the next step', 'Skills to use'].map(t => `## ${t}\n\nx\n`).join('\n'));
  run('note', '--body', note, '--close', '--lessons', 'a.md');
  assert.equal(run('status').note.fresh, true);
  assert.deepEqual(run('check').errors, []);
  assert.match(readFileSync(join(root, 'docs/wiki/index.md'), 'utf8'), /the a file/);
});

// Compat / fail
test('should exit 1 with one JSON line that names init when the repo has no wiki', () => {
  const r = cli(repo('plain'), ['check']);
  assert.deepEqual([r.code, r.out.ok, r.lines], [1, false, 1]);
  assert.match(JSON.stringify(r.out.errors), /\binit\b/);
});

// Flags / fail
test('should exit 2 with one JSON line when the folder is no git repo', () => {
  const r = cli(TMP, ['status']);
  assert.deepEqual([r.code, r.out.ok, r.lines], [2, false, 1]);
  assert.deepEqual(cli(TMP, []).code, 2);
});
