// Integration (ADR 0052): checkBug on a small repository: what it refuses before it runs a test, and how each test must behave on the old and the new code.
import { after, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkBug } from './bugs.mjs';

const base = mkdtempSync(join(tmpdir(), 'verify-bug-'));
after(() => rmSync(base, { recursive: true, force: true }));
const repo = join(base, 'repo');
const git = (...a) => execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { cwd: repo, encoding: 'utf8', stdio: 'pipe' }).trim();
const write = files => { for (const [f, text] of Object.entries(files)) { mkdirSync(join(repo, f, '..'), { recursive: true }); writeFileSync(join(repo, f), text); } };
const commit = files => { write(files); git('add', '-A'); git('commit', '-qm', 'step'); return git('rev-parse', 'HEAD'); };
const NAME = 'should say fixed when the tool runs';
/** A test in sh: prints its name, then fails unless value.txt says fixed. */
const script = (more = '') => `${more}\necho "${NAME}"\ngrep -q fixed value.txt\n`;

mkdirSync(repo);
git('init', '-q', '-b', 'main');
commit({ 'value.txt': 'broken\n', 'test/old.test.sh': script(), '.gitignore': 'node_modules\n' });
git('checkout', '-qb', 'feat');
const failedAt = commit({ 'src.txt': 'feature\n' });
commit({
  'value.txt': 'fixed\n', 'test/a.test.sh': script(), 'e2e/ui.test.sh': script('# playwright'), 'test/early.test.sh': 'test -f src2.txt || { echo no src2; exit 1; }\necho never named\n',
  'test/red.test.sh': `echo "${NAME}"\necho still broken\nexit 1\n`, 'src2.txt': 'x\n', 'test/dep.test.sh': script('test -f node_modules/dep/index.js || { echo no dep; exit 1; }'),
});

const at = (file = 'test/a.test.sh', more = {}) => ({ file, name: NAME, ...more });
const all = (one = at()) => ({ unit: one, integration: at(), e2e: at('e2e/ui.test.sh') });
let n = 0;
const check = (bug, opts = {}) => checkBug({ id: 'AC1', where: 'backend', tests: all(), ...bug }, { repo, runDir: join(base, `run${n++}`), failedAt, testCmd: 'sh {file}', env: process.env, timeoutSec: 20, ...opts });
const line = (level, file) => `test: ${level} ${file} "${NAME}" fails on ${failedAt.slice(0, 7)}, passes now`;

describe('the tests of a bug', () => {
  // BugRed / happy
  test('should give one line for each test when it fails on the old code and passes now', async () => {
    const r = await check({ where: 'ui' });
    assert.deepEqual(r, { errors: [], lines: [line('unit', 'test/a.test.sh'), line('integration', 'test/a.test.sh'), line('e2e', 'e2e/ui.test.sh')] });
  });

  // BugTests / fail
  test('should name what is wrong with the entry when a place, name, file or command does not fit', async () => {
    const why = async (bug, opts) => (await check(bug, opts)).errors;
    assert.deepEqual(await why({ where: 'phone' }), ['AC1: bugs needs where: "ui" or "backend"']);
    assert.match((await why({ tests: all({ file: 'test/a.test.sh' }) }))[0], /^AC1: this bug has no unit test/);
    assert.deepEqual(await why({ tests: all(at('test/gone.test.sh')) }), ['AC1: test/gone.test.sh is not there']);
    assert.deepEqual(await why({ tests: all(at('test/old.test.sh')) }), ['AC1: test/old.test.sh is not added or changed on this branch: the unit test of a bug is new']);
    assert.deepEqual(await why({ tests: all(at(undefined, { name: 'should be another' })) }), ['AC1: test/a.test.sh has no test named "should be another"']);
    assert.match((await why({}, { testCmd: undefined }))[0], /^AC1: test\/a\.test\.sh needs a command: "testCmd"/);
    assert.match((await why({ tests: all(at(undefined, { cmd: 'sh all.sh' })) }))[0], /^AC1: test\/a\.test\.sh needs a command/);
  });

  // BugRed / fail
  test('should refuse the test when it fails now or fails on the old code before it gets to its name', async () => {
    assert.deepEqual((await check({ tests: all(at('test/red.test.sh')) })), { errors: ['AC1: test/red.test.sh does not pass now: still broken'], lines: [] });
    write({ 'test/early.test.sh': `test -f src2.txt || { echo no src2; exit 1; }\necho "${NAME}"\n` });
    assert.deepEqual((await check({ tests: all(at('test/early.test.sh')) })).errors, [`AC1: test/early.test.sh fails on ${failedAt.slice(0, 7)} before it gets to "${NAME}": no src2`]);
    write({ 'test/node.test.mjs': `import { test } from 'node:test';\ntest('should show an error: no name', () => {});\ntest('${NAME}', () => { throw new Error('the sum is 6'); });\n` });
    assert.match((await check({ tests: all(at('test/node.test.mjs', { cmd: 'node --test {file}' })) })).errors[0], /^AC1: test\/node\.test\.mjs does not pass now: .*the sum is 6/);
  });

  // BugRed / edge
  test('should use the packages of the repository when the old code has none, and the command of the test when it has one', async () => {
    write({ 'node_modules/dep/index.js': 'x\n' });
    const r = await check({ tests: all(at('test/dep.test.sh', { cmd: 'sh -e {file}' })) });
    assert.deepEqual(r.errors, []);
    assert.equal(r.lines[0], line('unit', 'test/dep.test.sh'));
  });

  // BugRed / edge
  test('should keep the packages of the old code when it holds its own', async () => {
    git('add', '-f', 'node_modules');
    const own = commit({ 'value.txt': 'broken again\n' });
    write({ 'value.txt': 'fixed\n' });
    const r = await check({}, { failedAt: own });
    assert.deepEqual(r.errors, []);
    assert.equal(r.lines.length, 3);
  });

  // BugRed / edge
  test('should run on the old code with the helper of a test and with a test of any name when both are new', async () => {
    write({ 'test/help.sh': `echo "${NAME}"\n`, 'test/uses.test.sh': `# ${NAME}\nsh test/help.sh || exit 1\ngrep -q fixed value.txt\n`, 'checks.sh': script() });
    const r = await check({ tests: { ...all(at('test/uses.test.sh')), integration: at('checks.sh') } });
    assert.deepEqual(r, { errors: [], lines: [line('unit', 'test/uses.test.sh'), line('integration', 'checks.sh'), line('e2e', 'e2e/ui.test.sh')] });
  });
});
