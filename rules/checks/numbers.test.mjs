// Tests for numbers.mjs, the CI check for a doubled ADR number and for a changed skill with an old plugin version (ADR 0050).
// Each test starts the CLI on a small fixture repo. Run: node --test rules/checks/numbers.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'numbers.mjs');
const MANIFEST = '.claude-plugin/plugin.json';
const FIX = 'Run: node skills/definition-of-done/dod.mjs renumber';
const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const TEMP = [];
after(() => { for (const d of TEMP) rmSync(d, { recursive: true, force: true }); });

function temp() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'numbers-')));
  TEMP.push(dir);
  return dir;
}
function repoAt(root) {
  const g = (...a) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgSign=false', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', ...a], { encoding: 'utf8', env: GIT_ENV, stdio: ['ignore', 'pipe', 'pipe'] });
  const put = files => {
    for (const [p, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, p)), { recursive: true });
      writeFileSync(join(root, p), text);
    }
  };
  return { root, g, put, commit: files => { put(files); g('add', '-A'); g('commit', '-qm', 'c'); } };
}
const plugin = (v, about = 'Tools') => ({ [MANIFEST]: `${JSON.stringify({ name: 'web', version: v, description: about }, null, 2)}\n` });

// main at 2.45.0 with two ADRs; origin/main is its tip, and the branch `work` starts there
const BASE = repoAt(temp());
BASE.g('init', '-q', '-b', 'main', '--template=');
BASE.commit({ ...plugin('2.45.0'), 'docs/adr/0007-old.md': '# 7. Old\n', 'docs/adr/0008-a.md': '# 8. A\n', 'docs/adr/README.md': '# Decisions\n', 'skills/x/SKILL.md': 'x\n' });
BASE.g('update-ref', 'refs/remotes/origin/main', 'main');
BASE.g('checkout', '-qb', 'work');

function work(files) {
  const root = temp();
  cpSync(BASE.root, root, { recursive: true });
  const r = repoAt(root);
  if (files) r.commit(files);
  return r;
}
/** Main moves on by these files; the branch does not merge them. */
function mainMoves(r, files) {
  r.g('checkout', '-q', 'main');
  r.commit(files);
  r.g('update-ref', 'refs/remotes/origin/main', 'main');
  r.g('checkout', '-q', 'work');
}
/** -> [exit code, the one JSON line] */
function check(root, ...args) {
  const r = spawnSync(process.execPath, [CHECK, '--root', root, ...args], { encoding: 'utf8', env: GIT_ENV });
  assert.match(r.stdout, /^[^\n]+\n$/, r.stderr);
  return [r.status, JSON.parse(r.stdout)];
}
const CLEAN = [0, { ok: true, errors: [] }];
const red = (...errors) => [1, { ok: false, errors }];
const oldVersion = (now, base, files, take) => `the plugin version ${now} is not above ${base} of the default branch, and this branch changes files that users get (${files}): take ${take} or higher. ${FIX}`;

describe('two files of the ADR folder have one number', () => {
  // Double / happy
  it('should fail and name both files when a branch adds a number that is there', () => {
    const r = work({ 'docs/adr/0008-b.md': '# 8. B\n' });
    assert.deepEqual(check(r.root), red(`ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. ${FIX}`));
  });

  // Double / fail
  it('should pass when each ADR has its own number', () => {
    assert.deepEqual(check(work({ 'docs/adr/0009-b.md': '# 9. B\n' }).root), CLEAN);
  });

  // Double / edge
  it('should give one error for each number in rising order when two numbers are used more than once', () => {
    const r = work({ 'docs/adr/0008-c.md': 'c\n', 'docs/adr/0008-b.md': 'b\n', 'docs/adr/0007-new.md': 'n\n' });
    assert.deepEqual(check(r.root), red(
      `ADR number 7 is used 2 times: docs/adr/0007-new.md, docs/adr/0007-old.md. ${FIX}`,
      `ADR number 8 is used 3 times: docs/adr/0008-a.md, docs/adr/0008-b.md, docs/adr/0008-c.md. ${FIX}`,
    ));
  });

  // Double / edge
  it('should pass when the other files of the folder have no four digit number', () => {
    assert.deepEqual(check(work({ 'docs/adr/template.md': 't\n', 'docs/adr/8-short.md': 's\n', 'docs/adr/notes-0008.md': 'n\n' }).root), CLEAN);
  });

  // Double / edge
  it('should read the folder that .adr-dir names when the repo has one', () => {
    const r = work({ '.adr-dir': 'design\n', 'design/0002-a.md': 'a\n', 'design/0002-b.md': 'b\n' });
    assert.deepEqual(check(r.root), red(`ADR number 2 is used 2 times: design/0002-a.md, design/0002-b.md. ${FIX}`));
  });

  // Double / edge
  it('should fail when the doubled number is already on the default branch', () => {
    const r = work();
    mainMoves(r, { 'docs/adr/0008-b.md': 'b\n' });
    r.g('checkout', '-q', 'main');
    assert.deepEqual(check(r.root), red(`ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. ${FIX}`));
  });
});

describe('a branch changes a shipped file', () => {
  // Red / happy
  it('should fail with the version to take when the version is the one of the default branch', () => {
    assert.deepEqual(check(work({ 'skills/x/SKILL.md': 'y\n' }).root), red(oldVersion('2.45.0', '2.45.0', 'skills/x/SKILL.md', '2.45.1')));
  });

  // Red / happy
  it('should name one file and count the others when the branch changes a file of each shipped folder', () => {
    const r = work({ 'skills/x/SKILL.md': 'y\n', 'hooks/a.mjs': 'a\n', 'lib/b/b.mjs': 'b\n', 'rules/c.md': 'c\n', 'docs/d.md': 'd\n' });
    assert.deepEqual(check(r.root), red(oldVersion('2.45.0', '2.45.0', 'hooks/a.mjs, 3 more', '2.45.1')));
  });

  // Red / fail
  it('should pass when the version goes up, also from one digit to two', () => {
    assert.deepEqual(check(work({ 'skills/x/SKILL.md': 'y\n', ...plugin('2.45.1') }).root), CLEAN);
    const r = work({ 'skills/x/SKILL.md': 'y\n', ...plugin('2.100.0') });
    assert.deepEqual(check(r.root), CLEAN);
  });

  // Red / edge
  it('should compare with the tip of the default branch when it took the version after the fork', () => {
    const r = work({ 'skills/x/SKILL.md': 'y\n', ...plugin('2.46.0') });
    mainMoves(r, plugin('2.46.0', 'Other tools'));
    assert.deepEqual(check(r.root), red(oldVersion('2.46.0', '2.46.0', `${MANIFEST}, 1 more`, '2.46.1')));
  });

  // Red / edge
  it('should fail when the branch changes only the description in the manifest', () => {
    assert.deepEqual(check(work(plugin('2.45.0', 'More tools')).root), red(oldVersion('2.45.0', '2.45.0', MANIFEST, '2.45.1')));
  });

  // Red / edge
  it('should fail when the version goes down', () => {
    assert.deepEqual(check(work(plugin('2.44.0')).root), red(oldVersion('2.44.0', '2.45.0', MANIFEST, '2.45.1')));
  });

  // Red / edge
  it('should fail when the version of the branch is missing or not x.y.z', () => {
    for (const [v, shown] of [['v2.45.1', 'v2.45.1'], [undefined, '(none)']]) assert.deepEqual(check(work({ 'skills/x/SKILL.md': 'y\n', ...plugin(v) }).root), red(`the plugin version ${shown} is not x.y.z: take 2.45.1 or higher`));
  });

  // Red / edge
  it('should print one line for each error when a file name holds a line break', () => {
    const { root } = work({ 'skills/\n::error::hi\n.md': 'y\n' });
    const r = spawnSync(process.execPath, [CHECK, '--root', root], { encoding: 'utf8', env: GIT_ENV });
    assert.deepEqual([r.status, r.stderr.split('\n').length, /^::/m.test(r.stderr)], [1, 2, false]);
  });

  // Red / edge
  it('should give both errors when a number is doubled too', () => {
    const r = work({ 'docs/adr/0008-b.md': 'b\n', 'skills/x/SKILL.md': 'y\n' });
    const [code, out] = check(r.root);
    assert.equal(code, 1);
    assert.deepEqual([...out.errors].sort(), [`ADR number 8 is used 2 times: docs/adr/0008-a.md, docs/adr/0008-b.md. ${FIX}`, oldVersion('2.45.0', '2.45.0', 'skills/x/SKILL.md', '2.45.1')]);
  });

  // Red / fail
  // The check runs as its own process, so a stub of an import does not reach it.
  // allow: Blank Red
  it('should exit 2 and say why when an argument is unknown, has no value or names a base that is not there', () => {
    const { root } = work();
    for (const [args, why] of [[['--nope'], /--nope/], [['--base'], /--base/], [['--base', 'origin/gone'], /origin\/gone/]]) {
      const [code, out] = check(root, ...args);
      assert.equal(code, 2, args.join(' '));
      assert.deepEqual(Object.keys(out), ['ok', 'errors']);
      assert.equal(out.ok, false);
      assert.match(out.errors.join('\n'), why);
    }
  });

  // Red / happy
  // allow: Blank Red
  it('should run in one CI job against the base of the pull request when the test workflow runs', () => {
    const yml = readFileSync(join(HERE, '..', '..', '.github', 'workflows', 'test.yml'), 'utf8');
    const steps = yml.split(/^ {6}- /m).filter(s => s.includes('rules/checks/numbers.mjs'));
    assert.equal(steps.length, 1);
    assert.match(steps[0], /^ {8}run: node rules\/checks\/numbers\.mjs --base "origin\/\$\{\{ github\.base_ref \|\| 'main' \}\}"$/m);
    assert.match(steps[0], /^ {8}if: matrix\.os == 'ubuntu-latest' && matrix\.node == 24 && matrix\.shard == 1$/m);
    assert.doesNotMatch(steps[0], /continue-on-error/);
  });
});

describe('a branch changes nothing that users get', () => {
  const QUIET = { 'docs/guide.md': 'g\n', 'README.md': 'r\n', 'skills/x/a.test.mjs': 't\n', 'hooks/h.test.mjs': 't\n', 'rules/checks/c.mjs': 'c\n', 'tools/exam/e.mjs': 'e\n', 'evals/x/case.json': '{}\n', '.github/workflows/test.yml': 'on: push\n' };

  // Quiet / happy
  it('should pass when a pull request has only docs, tests, CI tools and exam files', () => {
    assert.deepEqual(check(work(QUIET).root), CLEAN);
  });

  // Quiet / fail
  it('should name only the shipped file when the pull request also changes one', () => {
    assert.deepEqual(check(work({ ...QUIET, 'skills/x/SKILL.md': 'y\n' }).root), red(oldVersion('2.45.0', '2.45.0', 'skills/x/SKILL.md', '2.45.1')));
  });

  // Quiet / edge
  it('should pass when the commit is the tip of the default branch', () => {
    const r = work();
    mainMoves(r, { 'skills/x/SKILL.md': 'y\n' });
    r.g('checkout', '-q', 'main');
    assert.deepEqual(check(r.root), CLEAN);
  });

  // Quiet / edge
  it('should pass when a docs branch is behind a default branch with a higher version', () => {
    const r = work({ 'docs/guide.md': 'g\n' });
    mainMoves(r, { 'skills/x/SKILL.md': 'y\n', ...plugin('2.46.0') });
    assert.deepEqual(check(r.root), CLEAN);
  });

  // Quiet / edge
  it('should pass when only the default branch changed a shipped file after the fork', () => {
    const r = work({ 'docs/guide.md': 'g\n' });
    mainMoves(r, { 'skills/x/SKILL.md': 'y\n' });
    assert.deepEqual(check(r.root), CLEAN);
  });

  // Quiet / edge
  it('should report only the commit that raised no version when each commit of a history is checked', () => {
    const r = work();
    const history = [{ 'skills/x/SKILL.md': '1\n', ...plugin('2.45.1') }, { 'docs/guide.md': 'g\n' }, { 'skills/x/SKILL.md': '2\n' }, { 'lib/b.mjs': 'b\n', ...plugin('2.46.0') }];
    const results = history.map(files => { r.commit(files); return check(r.root, '--base', 'HEAD~1'); });
    assert.deepEqual(results, [CLEAN, CLEAN, red(oldVersion('2.45.1', '2.45.1', 'skills/x/SKILL.md', '2.45.2')), CLEAN]);
  });

  // Quiet / edge
  it('should pass when a side has no plugin manifest', () => {
    const r = work({ 'skills/x/SKILL.md': 'y\n' });
    rmSync(join(r.root, MANIFEST));
    r.commit({});
    assert.deepEqual(check(r.root), CLEAN);
    r.g('update-ref', 'refs/remotes/origin/main', 'HEAD');
    r.commit({ 'skills/x/SKILL.md': 'z\n', ...plugin('1.0.0') });
    assert.deepEqual(check(r.root), CLEAN);
  });

  // Quiet / edge
  it('should give the same answer when the root is a linked folder', () => {
    const link = join(temp(), 'link');
    symlinkSync(work(QUIET).root, link);
    assert.deepEqual(check(link), CLEAN);
  });
});
