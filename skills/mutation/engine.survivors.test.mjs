// ADR 0042 Reuse: a survivor of an earlier run runs only against tests that are new or changed, or whose loaded files or data files changed.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, CALC3, SRC, SUB, WEAK_BODY, covOpts, covRepo, importing, logSize, logged, mutantRuns, realTemp, runDirect, testsRun, unrelated } from './fixtures/coverage.mjs';
import { NODE_CMD, commit } from './fixtures/repo.mjs';
import { UsageError, runMutation } from './engine.mjs';

const A = 'test/a.test.mjs', B = 'test/b.test.mjs', N = 'test/new.test.mjs', HELPER = 'test/helper.mjs', DATA = 'data/input.json', OTHER = 'src/other.mjs';
const FILES = {
  [A]: importing('a', WEAK_BODY),
  [B]: importing('b', `import { one } from './helper.mjs';\nassert.equal(one, 1);\n${WEAK_BODY}`),
  [HELPER]: 'export const one = 1;\n', [DATA]: '{"a": 1}\n', [OTHER]: 'export const other = 1;\n',
};
const LINES = [ADD, SUB];
// the earlier run, made once: a Result holds blobs, keys and ids and no path outside the repo, so it reads the same against each test's own copy of the repo
let first, firstLog;
const cleanups = [];
before(async () => {
  const fx = covRepo({ after: f => cleanups.push(f) }, FILES);
  first = await runMutation(covOpts(fx, LINES, [A, B]));
  firstLog = testsRun(fx.log);
});
after(() => { for (const f of cleanups) f(); });

/** changes files on top of the fixture repo and runs again with the earlier Result. -> { r, ran } */
async function again(t, change, { tests = [A, B], lines = LINES, reuse = [first], ...more } = {}) {
  const fx = covRepo(t, FILES);
  if (change) commit(fx.repo, change);
  const r = await runMutation(covOpts(fx, lines, tests, { reuse, ...more }));
  return { fx, r, ran: testsRun(fx.log, { source: change?.[SRC] ?? CALC3 }) };
}
const short = r => r.mutants.map(m => [m.line, m.result, m.tried, m.reused === true]);

// Reuse / edge
test('should read the Results that can be read when reuse holds paths', async t => {
  const dir = realTemp(t), good = join(dir, 'good.json'), bad = join(dir, 'bad.json');
  writeFileSync(good, JSON.stringify(first));
  writeFileSync(bad, '{"mutants": [');
  const { r, ran } = await again(t, null, { reuse: [join(dir, 'missing.json'), bad, good] });
  assert.deepEqual(ran, []);
  assert.deepEqual(r.mutants.map(m => m.result), ['survived', 'survived']);
});

// Reuse / happy
test('should run no test against a survivor when nothing changed since the earlier Result', async t => {
  assert.deepEqual(firstLog, ['a', 'a', 'b', 'b'], 'the earlier run ran both tests against both mutants');
  const { r, ran } = await again(t);
  assert.deepEqual(ran, []);
  assert.deepEqual(short(r), [[ADD, 'survived', [A, B], true], [SUB, 'survived', [A, B], true]]);
  assert.deepEqual(r.testKeys, first.testKeys);
  assert.equal(r.pass, false);
});

// Reuse / happy
test('should run a survivor only against the new test when a test file was added', async t => {
  const { r, ran } = await again(t, { [N]: importing('new', 'assert.equal(add(2, 1), 3);\nsub(1, 1);') }, { tests: [A, B, N] });
  assert.deepEqual(ran, ['new', 'new']);
  assert.deepEqual(r.mutants.map(m => [m.line, m.result, m.by]).slice(0, 1), [[ADD, 'killed', N]]);
  assert.deepEqual([r.mutants[1].result, r.mutants[1].tried], ['survived', [A, B, N]]);
});

// Reuse / edge
test('should run only the changed test again when one test file has other bytes', async t => {
  const { r, ran } = await again(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);\nassert.equal(sub(2, 1), 1);') });
  assert.deepEqual(ran, ['a', 'a']);
  assert.deepEqual(r.mutants.map(m => [m.result, m.by]), [['killed', A], ['killed', A]]);
});

// Reuse / edge
test('should run a test again when a helper that it loads changed', async t => {
  const { r, ran } = await again(t, { [HELPER]: 'export const one = 1; // changed\n' });
  assert.deepEqual(ran, ['b', 'b']);
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [A, B]], ['survived', [A, B]]]);
  assert.equal(r.testKeys[A], first.testKeys[A]);
  assert.notEqual(r.testKeys[B], first.testKeys[B]);
});

// Reuse / edge
test('should run every test again when a data file of the repo changed', async t => {
  const { r, ran } = await again(t, { [DATA]: '{"a": 2}\n' });
  assert.deepEqual(ran, ['a', 'a', 'b', 'b']);
  assert.deepEqual(r.mutants.map(m => m.result), ['survived', 'survived']);
});

// Reuse / edge
test('should run every test again when a code file that no test loads changed', async t => {
  const { ran } = await again(t, { [OTHER]: 'export const other = 2;\n' }); // a test can read it as text, and nothing shows that
  assert.deepEqual(ran, ['a', 'a', 'b', 'b']);
});

// Reuse / edge
test('should run every test again when a helper in the test folder changed and no test loads it', async t => {
  const files = { ...FILES, 'test/more.mjs': 'export const more = 1;\n' }, fx = covRepo(t, files);
  const one = await runMutation(covOpts(fx, LINES, [A, B]));
  commit(fx.repo, { 'test/more.mjs': 'export const more = 2;\n', [N]: unrelated('new') });
  const from = logSize(fx.log);
  await runMutation(covOpts(fx, LINES, [A, B], { reuse: [one] }));
  assert.deepEqual(testsRun(fx.log, { from }), ['a', 'a', 'b', 'b']);
});

// Reuse / fail
test('should run a test again when it was dropped in the earlier run because it failed without a mutant', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);') });
  let plain = 0;
  const bad = async o => (!o.cmd.at(-1).includes('ZT-MUTANT') && !o.env.some(e => e.startsWith('NODE_V8_COVERAGE=')) ? (plain++, { exit: 1 }) : runDirect(o));
  const one = await runMutation(covOpts(fx, ADD, [A], { inproc: bad }));
  assert.deepEqual([plain, one.mutants.map(m => [m.result, m.tried, m.reason])], [2, [['survived', [], 'the test files that ran this line fail without a mutant too']]]);
  const two = await runMutation(covOpts(fx, ADD, [A], { reuse: [one] }));
  assert.deepEqual(two.mutants.map(m => [m.result, m.by]), [['killed', A]]);
});

// Reuse / edge
test('should count a kill when the run without a mutant fails once and then passes', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);') });
  let plain = 0;
  const once = async o => (!o.cmd.at(-1).includes('ZT-MUTANT') && !o.env.some(e => e.startsWith('NODE_V8_COVERAGE=')) && !plain++ ? { exit: 1 } : runDirect(o));
  const r = await runMutation(covOpts(fx, ADD, [A], { inproc: once }));
  assert.deepEqual([r.pass, r.tests.notUsable], [true, []]);
});

// Reuse / edge
test('should run every test again when the test command changed', async t => {
  const { ran } = await again(t, null, { cmd: `${NODE_CMD} more` });
  assert.deepEqual(ran, ['a', 'a', 'b', 'b']);
});

// Reuse / edge
test('should keep a kill of an earlier Result only when its test command is the same', async t => {
  const killed = { ...first, mutants: first.mutants.map(({ tried, ...m }) => ({ ...m, result: 'killed', by: tried[0], exit: 1 })) };
  assert.deepEqual((await again(t, null, { reuse: [killed] })).ran, []);
  const other = await again(t, null, { reuse: [killed], cmd: `${NODE_CMD} more` });
  assert.deepEqual(other.ran, ['a', 'a', 'b', 'b']);
});

// Reuse / fail
test('should run every mutant again when the source file has other bytes', async t => {
  const { r, ran } = await again(t, { [SRC]: `${CALC3}// one more line\n` });
  assert.deepEqual(r.mutants.map(m => m.id), first.mutants.map(m => m.id), 'the same mutants, by id');
  assert.deepEqual(ran, ['a', 'a', 'b', 'b']);
  assert.ok(r.mutants.every(m => m.reused === undefined), JSON.stringify(r.mutants));
});

// Reuse / fail
test('should run every survivor again when the earlier Result has no testKeys or no tried', async t => {
  const { testKeys, ...noKeys } = first;
  assert.deepEqual(Object.keys(testKeys), [A, B]);
  const noTried = { ...first, mutants: first.mutants.map(({ tried, ...m }) => ({ ...m, was: tried.length })) };
  const { r, ran } = await again(t, null, { reuse: [noKeys, noTried] });
  assert.deepEqual(ran, ['a', 'a', 'b', 'b']);
  assert.ok(r.mutants.every(m => m.reused === undefined), JSON.stringify(r.mutants));
});

// Reuse / edge
test('should use paths and Result objects together when reuse mixes them', async t => {
  const dir = covRepo(t, {}).dir, path = join(dir, 'add.json');
  const only = line => ({ ...first, mutants: first.mutants.filter(m => m.line === line) });
  writeFileSync(path, JSON.stringify(only(ADD)));
  const { r, ran } = await again(t, null, { reuse: [path, only(SUB)] });
  assert.deepEqual(ran, []);
  assert.deepEqual(r.mutants.map(m => m.reused), [true, true]);
});

// Reuse / edge
test('should not run the sweep again when a left-out test already ran against the survivor', async t => {
  const fx = covRepo(t, { ...FILES, [N]: unrelated('idle') });
  const one = await runMutation(covOpts(fx, LINES, [A, N]));
  assert.deepEqual(one.sweep, { tests: 1, survivors: 2, found: 0 });
  const from = logSize(fx.log);
  const two = await runMutation(covOpts(fx, LINES, [A, N], { reuse: [one] }));
  assert.deepEqual(mutantRuns(fx.log, { from }), []);
  assert.equal('sweep' in two, false);
  assert.deepEqual(short(two), [[ADD, 'survived', [A, N], true], [SUB, 'survived', [A, N], true]]);
});

// Reuse / edge
test('should keep a timeout only when the earlier run was stopped and coverage is on or onStart is given', async t => {
  const hung = { ...first, stopped: true, mutants: first.mutants.map(({ tried, ...m }) => ({ ...m, result: 'timeout', by: tried[0], exit: 124, limit: 60 })) };
  const kept = await again(t, null, { reuse: [hung] });
  assert.deepEqual(kept.ran, []);
  assert.deepEqual(kept.r.mutants.map(m => [m.result, m.by, m.reused]), [['timeout', A, true], ['timeout', A, true]]);
  const started = await again(t, null, { reuse: [hung], select: 'imports', onStart: () => {} });
  assert.deepEqual(started.ran, []);
  const finished = await again(t, null, { reuse: [{ ...hung, stopped: undefined }] });
  assert.equal(finished.ran.length, 4, 'a hang of a finished gate runs again: the machine can have been busy');
  const today = await again(t, null, { reuse: [hung], select: 'imports' });
  assert.deepEqual(today.ran, ['a', 'a', 'b', 'b']);
  assert.deepEqual(today.r.mutants.map(m => m.result), ['survived', 'survived']);
});

// Limit / edge
test('should run a hung mutant again when the earlier run waited too short for the limit of now', async t => {
  const hung = limit => ({ ...first, stopped: true, mutants: first.mutants.map(({ tried, ...m }) => ({ ...m, result: 'timeout', by: tried[0], exit: 124, ...(limit && { limit }) })) });
  const ran = async (limit, more) => (await again(t, null, { reuse: [hung(limit)], ...more })).ran.length;
  const short = { hangLimit: 'baseline', timeout: 120 }, today = { select: 'imports', onStart: () => {}, timeout: 60 }; // the limits are 30 and 60 seconds
  assert.deepEqual([await ran(30, short), await ran(15, short), await ran(14, short), await ran(undefined, short)], [0, 0, 4, 4]);
  assert.deepEqual([await ran(60, today), await ran(59, today)], [0, 4]);
});

// Save / edge
test('should run every test again when select is imports and any file of the repo changed', async t => {
  const mode = { select: 'imports', onStart: () => {} };
  const fx = covRepo(t, FILES);
  const one = await runMutation(covOpts(fx, LINES, [A, B], mode));
  let from = logSize(fx.log);
  const same = await runMutation(covOpts(fx, LINES, [A, B], { ...mode, reuse: [one] }));
  assert.deepEqual(testsRun(fx.log, { from }), []);
  assert.deepEqual(same.mutants.map(m => m.reused), [true, true]);
  commit(fx.repo, { [OTHER]: 'export const other = 2;\n' });
  from = logSize(fx.log);
  await runMutation(covOpts(fx, LINES, [A, B], { ...mode, reuse: [one] }));
  assert.deepEqual(testsRun(fx.log, { from }), ['a', 'a', 'b', 'b']);
});

// Reuse / edge
test('should run a test again when it was not usable in the earlier run', async t => {
  const fx = covRepo(t, { ...FILES, [N]: logged('new', 'assert.equal(1, 2);') });
  const one = await runMutation(covOpts(fx, LINES, [A, N]));
  assert.deepEqual(one.tests, { run: [A], notUsable: [N] });
  commit(fx.repo, { [N]: importing('new', 'assert.equal(add(2, 1), 3);\nassert.equal(sub(2, 1), 1);') });
  const from = logSize(fx.log);
  const two = await runMutation(covOpts(fx, LINES, [A, N], { reuse: [one] }));
  assert.deepEqual(testsRun(fx.log, { from }), ['new', 'new']);
  assert.deepEqual(two.mutants.map(m => [m.result, m.by]), [['killed', N], ['killed', N]]);
});

// Reuse / fail
test('should refuse reuse when it is not a list of paths and Results', async t => {
  const fx = covRepo(t, FILES);
  for (const reuse of ['x', {}, [[]], [null], [7]]) await assert.rejects(runMutation(covOpts(fx, ADD, [A], { reuse })), e => e instanceof UsageError && /reuse must be a list/.test(e.message), JSON.stringify(reuse));
});

// Reuse / fail
test('should run every test again when the earlier document is not a Result', async t => {
  const { r, ran } = await again(t, null, { lines: ADD, reuse: [{ blobs: first.blobs, testKeys: first.testKeys }, { ...first, blobs: null }, { ...first, testKeys: [] }] });
  assert.deepEqual([ran, r.mutants[0].result], [['a', 'b'], 'survived']);
});
