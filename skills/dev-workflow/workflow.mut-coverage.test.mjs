// ADR 0042 in `workflow.mjs next` and `status`: the flag, the jobs, the lock message, the notes and the progress. What a stopped gate leaves for the next one is
// tested in workflow.mut-saved.test.mjs.
// main() in this process on the fixture of fixtures/gate.mjs: five mutants on three lines, and tests that log which source text they saw.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { FlagError, readFlags } from './flags.mjs';
import { lockRun, newKey, openJournal } from './journal.mjs';
import { mutationNotes as notesOf } from './workflow.mjs';
import { LOCK, PARTIAL } from './fixtures/journal.mjs';
import { ADD, IDLE, SRC, STRONG, STRONG_TEST, SUB, TEST_CMD, WEAK, WEAK_BODY, gateRun, importing, logSize, mutantRuns, mutationJson, mutationNotes, spyEngine, unrelated } from './fixtures/gate.mjs';

const weak = importing('weak', WEAK_BODY);
const MODE = 'WORKFLOW_MUTATION_SELECT_MODE';
const errs = r => JSON.stringify(r.out);

// ---------------------------------------------------------------- the flag
// Flag / happy
test('should read coverage as the default and both values in any case when the select flag is read', () => {
  for (const [value, want] of [[undefined, 'coverage'], ['', 'coverage'], ['  ', 'coverage'], ['coverage', 'coverage'], [' Coverage ', 'coverage'], ['imports', 'imports'], ['IMPORTS', 'imports']]) {
    assert.equal(readFlags({ [MODE]: value }).mutationSelect, want, JSON.stringify(value));
  }
});

// Flag / fail
test('should stop with exit 2 and name the fix when the select flag has another value', async t => {
  for (const bad of ['all', 'true', 'coverage,imports', '1']) {
    assert.throws(() => readFlags({ [MODE]: bad }), e => e instanceof FlagError && e.message === `${MODE}=${bad} is not valid: use coverage or imports`);
  }
  const fx = await gateRun(t, { [WEAK]: weak }), r = await fx.next([], { [MODE]: 'all' });
  assert.deepEqual([r.code, r.out.errors], [2, [`${MODE}=all is not valid: use coverage or imports`]]);
  assert.equal(logSize(fx.log), 0, 'nothing ran');
});

// Jobs / happy
test('should start the engine with 1.5 test runs for each core when the mode is coverage or imports', async t => {
  const jobs = Math.ceil(1.5 * availableParallelism());
  const fx = await gateRun(t, { [STRONG]: STRONG_TEST }), out = join(fx.dir, 'options.json');
  const env = { MUTATION_DIR: spyEngine(fx.dir, out) };
  const first = await fx.next([], { ...env, [MODE]: 'imports' });
  assert.equal(first.code, 0, errs(first));
  assert.deepEqual(JSON.parse(readFileSync(out, 'utf8')), { jobs, select: 'imports', hangLimit: 'fixed' });
  fx.setState({ step: 'review' });
  const second = await fx.next([], env);
  assert.equal(second.code, 0, errs(second));
  assert.deepEqual(JSON.parse(readFileSync(out, 'utf8')), { jobs, select: 'coverage', hangLimit: 'baseline' });
});

// Flag / edge
test('should run a test that only a computed import links when the mode is imports, and not when it is coverage', async t => {
  const files = { [IDLE]: unrelated('idle'), [WEAK]: weak };
  const runs = async mode => {
    const fx = await gateRun(t, files), r = await fx.next([], mode ? { [MODE]: mode } : {});
    assert.equal(r.code, 1, errs(r));
    return { m: mutationJson(fx.run), idle: mutantRuns(fx.log).filter(x => x.test === 'idle').length };
  };
  const today = await runs('imports');
  assert.deepEqual([today.idle, 'coverage' in today.m, 'sweep' in today.m], [5, false, false], 'once for each survivor');
  const now = await runs();
  assert.deepEqual([now.idle, now.m.sweep], [3, { tests: 1, survivors: 5, found: 0 }], 'only the sweep: three rounds for three survivors on one line');
  assert.deepEqual(now.m.mutants.map(m => [m.id, m.result]), today.m.mutants.map(m => [m.id, m.result]), 'the same verdicts');
});

// ---------------------------------------------------------------- the lock
// Lock / fail
test('should refuse, name the running gate and run nothing when a live process holds the lock', async t => {
  const fx = await gateRun(t, { [WEAK]: weak }), lock = lockRun(fx.run), { started } = lockRun(fx.run).held;
  const say = how => [`the mutation gate of demo is already running (pid ${process.pid}, started ${started}, ${how})`];
  const none = await fx.next();
  assert.deepEqual([none.code, none.out.ok, none.out.errors], [1, false, say('no result yet')]);

  const key = newKey(), journal = openJournal(fx.run, key);
  fx.setState({ journalKey: key });
  journal.start({ total: 5, blobs: {}, testBlobs: {}, testKeys: {} });
  assert.deepEqual((await fx.next()).out.errors, say('no result yet'));
  for (const id of ['X-1', 'X-2']) journal.add({ id, file: SRC, line: ADD, result: 'killed', by: WEAK });
  assert.deepEqual((await fx.next()).out.errors, say('2 of 5 done'));

  assert.equal(logSize(fx.log), 0, 'no test ran');
  assert.equal(mutationJson(fx.run), null);
  assert.deepEqual(fx.gateFiles().sort(), [LOCK, PARTIAL].sort(), 'the files of the running gate stay');
  assert.equal(fx.state().step, 'review');
  lock.release();
});

// Lock / happy
test('should leave no lock and no saved lines when the gate ended open, shut or with a usage error', async t => {
  const shut = await gateRun(t, { [WEAK]: weak }), r = await shut.next();
  assert.deepEqual([r.code, shut.gateFiles(), 'mutation' in await shut.status()], [1, [], false]);
  assert.match(shut.state().journalKey, /^[0-9a-f]{32,}$/);
  const open = await gateRun(t, { [STRONG]: STRONG_TEST }), ok = await open.next();
  assert.deepEqual([ok.code, ok.out.step, open.gateFiles()], [0, 'verify', []], errs(ok));
  shut.setState({ testCmd: 'node' });
  const usage = await shut.call(['next']);
  assert.deepEqual([usage.code, shut.gateFiles()], [2, []], errs(usage));
});

// ---------------------------------------------------------------- status
// Status / happy
test('should show how many mutants are done and the survivors when a gate runs or was stopped', async t => {
  const fx = await gateRun(t, { [WEAK]: weak }), key = newKey(), lock = lockRun(fx.run);
  fx.setState({ journalKey: key });
  assert.deepEqual((await fx.status()).mutation, { running: true, done: 0, total: null, survivors: [] });
  const journal = openJournal(fx.run, key);
  journal.start({ total: 5, blobs: {}, testBlobs: {}, testKeys: {} });
  journal.add({ id: 'X-1', file: SRC, line: ADD, result: 'killed', by: WEAK });
  journal.add({ id: 'X-2', file: SRC, line: SUB, result: 'survived', tried: [WEAK] });
  const want = { done: 2, total: 5, survivors: [`X-2 ${SRC}:${SUB}`] };
  assert.deepEqual((await fx.status()).mutation, { running: true, ...want });
  lock.release();
  const { ok, mutation } = await fx.status();
  assert.deepEqual([ok, mutation], [true, { running: false, ...want }]);
});

// Status / edge
test('should say nothing about the gate when no gate runs and none was stopped', async t => {
  const fx = await gateRun(t, { [WEAK]: weak });
  assert.equal('mutation' in await fx.status(), false);
});

// Status / fail
test('should count nothing when the saved lines were not written by next', async t => {
  const fx = await gateRun(t, { [WEAK]: weak }), journal = openJournal(fx.run, newKey());
  fx.setState({ journalKey: newKey() });
  journal.start({ total: 5, blobs: {}, testBlobs: {}, testKeys: {} });
  journal.add({ id: 'X-2', file: SRC, line: SUB, result: 'survived', tried: [WEAK] });
  assert.equal('mutation' in await fx.status(), false, 'lines that next did not write are no progress');
});

// ---------------------------------------------------------------- the notes
// NoData / happy
test('should name the test files in a note when they gave no coverage', async t => {
  const shell = 'test/c.test.sh', cmd = `case {file} in *.sh) sh {file} ;; *) ${TEST_CMD} ;; esac`;
  const fx = await gateRun(t, { [STRONG]: STRONG_TEST, [shell]: `test -f ${SRC}\n` }), r = await fx.next(['--test-cmd', cmd]);
  assert.equal(r.code, 0, errs(r));
  const [note, ...others] = mutationNotes(r);
  assert.ok(note.startsWith('mutation: 1 test file(s) gave no coverage and were picked by their imports: '), note);
  assert.ok(note.includes(shell), note);
  assert.deepEqual(others, []);
});

// Sweep / happy
test('should note how many survivors were checked when the sweep ran', async t => {
  const fx = await gateRun(t, { [WEAK]: weak, [IDLE]: unrelated('idle') }), r = await fx.next();
  assert.deepEqual(mutationNotes(r), ['mutation: 5 survivor(s) checked against 1 test file(s) that were left out: 0 found']);
});

// NoData / edge
test('should give no mutation note when each test has coverage and nothing was left out', async t => {
  const fx = await gateRun(t, { [STRONG]: STRONG_TEST }), r = await fx.next();
  assert.deepEqual([r.code, mutationNotes(r)], [0, []]);
});

// Python / fail
test('should say how to install coverage.py when a Python source changed and it is missing', async t => {
  const py = op => `def add(a, b):\n    r = a ${op} b\n    return r\n`;
  const fx = await gateRun(t, { 'test/test_calc.py': 'from src.calc import add\nassert add(2, 1) == 3\n' }, {
    // the import error of a missing package, also on a machine that has coverage.py
    base: { 'coverage.py': 'raise ImportError("No module named coverage", name="coverage")\n', 'src/__init__.py': '' },
    before: { 'src/calc.py': py('- -') }, source: { 'src/calc.py': py('+') },
  });
  const r = await fx.next(['--test-cmd', 'python3 {file}']);
  assert.equal(r.code, 0, errs(r));
  assert.deepEqual(mutationJson(fx.run).coverage, { line: 0, file: 0, none: 0, nocov: 1, partial: 0 });
  assert.equal(mutationNotes(r).filter(n => n.includes('pip install coverage')).length, 1, errs(r));
});

// NoData / edge
test('should name ten test files and count the rest when more gave no coverage', () => {
  const names = n => Array.from({ length: n }, (_, i) => `t${i}`), noteOf = n => notesOf({ mutants: [], noCoverage: names(n), coverage: { none: 0, partial: 0, nocov: n } }, ['a.mjs'], 'r.json');
  const say = (n, list) => [`mutation: ${n} test file(s) gave no coverage and were picked by their imports: ${list} (0 wrote none, 0 only a part, ${n} ran Python without coverage.py)`];
  assert.deepEqual(noteOf(10), say(10, names(10).join(', ')), 'and no word about coverage.py when no Python source changed');
  assert.deepEqual(noteOf(12), say(12, `${names(10).join(', ')} and 2 more`));
});
