// ADR 0042: select 'coverage' of runMutation: which test files a mutant runs against, from what the first run recorded. Each fixture test logs the source text it saw,
// so the log proves which test ran against which mutant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADD, AREA, SRC, SUB, WEAK_BODY, computing, covOpts, covRepo, importing, logSize, logged, mutantRuns, runDirect, spawning, testsRun, unrelated, verdicts } from './fixtures/coverage.mjs';
import { NODE_CMD, attempt, calcOpts, calcRepo, git } from './fixtures/repo.mjs';
import { UsageError, runMutation } from './engine.mjs';
import { headRunDoc, runIdentity } from './proc.mjs';

delete process.env.MUTATION_COVER_DIR; // the gate of this repo sets it for this file; the fixtures below ask for the one of their own run
const A = 'test/a.test.mjs', B = 'test/b.test.mjs', C = 'test/c.test.mjs';
const NONE = { line: 0, file: 0, none: 0, nocov: 0, partial: 0 };

// ---------------------------------------------------------------- by line
// ByLine / happy
test('should run a mutant only against the test that ran its line when two tests import the source', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);'), [B]: importing('b', 'assert.equal(sub(2, 1), 1);') });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [A, B]));
  assert.deepEqual(verdicts(r), [[ADD, 'killed', A], [SUB, 'killed', B]]);
  assert.deepEqual(mutantRuns(fx.log).sort((x, y) => (x.test < y.test ? -1 : 1)), [
    { test: 'a', lines: { [ADD]: 'const r = a - b;' } },
    { test: 'b', lines: { [SUB]: 'const r = a + b;' } },
  ]);
  assert.deepEqual(r.coverage, { ...NONE, line: 2 });
  assert.equal(r.sweep, undefined);
  assert.equal(r.pass, true);
});

// ByLine / happy
test('should leave out a test when its computed import does not load the source', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);'), [B]: unrelated('b') });
  const r = await runMutation(covOpts(fx, ADD, [A, B], { first: [[B]] })); // b would run first, if it ran at all
  assert.deepEqual(verdicts(r), [[ADD, 'killed', A]]);
  assert.deepEqual(testsRun(fx.log), ['a']);
  assert.deepEqual(r.tests, { run: [A, B], notUsable: [] });
});

// ByLine / edge
test('should keep a test when it reaches the line through a computed import', async t => {
  const fx = covRepo(t, { [A]: computing('a', 'assert.equal(add(2, 1), 3);'), [B]: unrelated('b') });
  const r = await runMutation(covOpts(fx, ADD, [A, B]));
  assert.deepEqual(verdicts(r), [[ADD, 'killed', A]]);
  assert.deepEqual(testsRun(fx.log), ['a']);
});

// ByLine / edge
test('should keep a test when a program that it starts ran the line', async t => {
  const fx = covRepo(t, { [A]: spawning('a', "assert.equal(cli('add', 2, 1), 3);"), [B]: spawning('b', "assert.equal(cli('sub', 2, 1), 1);") });
  const r = await runMutation(covOpts(fx, ADD, [A, B]));
  assert.deepEqual(verdicts(r), [[ADD, 'killed', A]]);
  assert.deepEqual(testsRun(fx.log), ['a']);
  assert.equal(r.sweep, undefined);
});

// ByLine / fail
test('should let a mutant survive with a reason when no test file ran its line', async t => {
  const plain = name => logged(name, 'assert.equal(1 + 1, 2);'); // no import of the source and no computed one: nothing is linked
  const fx = covRepo(t, { [A]: plain('a'), [B]: plain('b') });
  const r = await runMutation(covOpts(fx, ADD, [A, B]));
  const [m] = r.mutants;
  assert.equal(m.result, 'survived');
  assert.equal(m.reason, 'no test file ran this line');
  assert.deepEqual(m.tried, []);
  assert.deepEqual(testsRun(fx.log), []);
  assert.equal(r.sweep, undefined);
  assert.equal(r.pass, false);
});

// ByLine / edge
test('should list the sorted test files that ran against a survivor when every test passes', async t => {
  const fx = covRepo(t, { [C]: importing('c', WEAK_BODY), [A]: importing('a', WEAK_BODY), [B]: importing('b', WEAK_BODY) });
  const r = await runMutation(covOpts(fx, ADD, [C, A, B]));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [A, B, C]]]);
  assert.deepEqual(testsRun(fx.log), ['a', 'b', 'c']);
  assert.deepEqual(Object.keys(r.testKeys).sort(), [A, B, C]);
  for (const k of Object.values(r.testKeys)) assert.match(k, /^[0-9a-f]{16,}$/);
});

// ---------------------------------------------------------------- by file
const TS = 'src/calc.ts';
const TS_SRC = `export function add(a: number, b: number): number {
  const r: number = a + b;
  return r;
}

export function sub(a: number, b: number): number {
  const r: number = a - b;
  return r;
}
`;
const TS_CMD = NODE_CMD.replace(' {file}', ' --experimental-strip-types --no-warnings {file}');
const tsTest = (name, body) => logged(name, `import { add, sub } from '../src/calc.ts';\n${body}`, TS);
const tsOpts = (fx, tests) => covOpts(fx, ADD, tests, { files: `${TS}:${ADD}-${ADD}`, cmd: TS_CMD });
const tsRuns = fx => testsRun(fx.log, { source: TS_SRC });

// ByFile / happy
test('should run a mutant against each test that loaded the file when the source is TypeScript', async t => {
  const fx = covRepo(t, { [TS]: TS_SRC, [A]: tsTest('a', 'assert.equal(sub(2, 1), 1);'), [B]: tsTest('b', 'assert.equal(sub(5, 1), 4);') });
  const r = await runMutation(tsOpts(fx, [A, B]));
  assert.deepEqual(r.mutants.map(m => [m.file, m.result, m.tried]), [[TS, 'survived', [A, B]]]);
  assert.deepEqual(tsRuns(fx), ['a', 'b'], 'neither test ran the line, both loaded the file');
  assert.deepEqual(r.coverage, { ...NONE, file: 2 });
  assert.equal(r.sweep, undefined);
});

// ByFile / edge
test('should leave out a test that is only linked when it never loaded the TypeScript file', async t => {
  const fx = covRepo(t, { [TS]: TS_SRC, [A]: tsTest('a', 'assert.equal(add(2, 1), 3);'), [B]: logged('b', "const p = ['node', 'path'];\nassert.ok(await import(p.join(':')));", TS) });
  const r = await runMutation({ ...tsOpts(fx, [A, B]), first: [[B]] });
  assert.deepEqual(verdicts(r), [[ADD, 'killed', A]]);
  assert.deepEqual(tsRuns(fx), ['a']);
});

// ---------------------------------------------------------------- no coverage data
const SHELL = 'test/c.test.sh';
const MIXED_CMD = `case {file} in *.sh) sh {file} ;; *) ${NODE_CMD} ;; esac`;

// NoData / happy
test('should keep a test that wrote no coverage when the import rule links it', async t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY), [SHELL]: `grep -q 'a + b;' ${SRC}\n` });
  const r = await runMutation(covOpts(fx, ADD, [A, SHELL], { cmd: MIXED_CMD }));
  assert.deepEqual(verdicts(r), [[ADD, 'killed', SHELL]]);
  assert.deepEqual(r.coverage, { ...NONE, line: 1, none: 1 });
  assert.equal(r.sweep, undefined, 'the test ran with the others, not in a sweep');
});

// NoData / fail
test('should keep a linked test and count it as partial when its coverage file is broken', async t => {
  const broken = "const { writeFileSync } = await import('node:fs');\nif (process.env.MUTATION_COVER_DIR) writeFileSync(`${process.env.MUTATION_COVER_DIR}/coverage-1-2-3.json`, '{\"result\": [');\n";
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);'), [B]: unrelated('b').replace(/$/, broken) });
  const r = await runMutation(covOpts(fx, SUB, [A, B]));
  assert.deepEqual(r.mutants.map(m => m.result), ['survived']);
  assert.deepEqual(r.mutants[0].tried, [A, B]);
  assert.equal(r.coverage.partial, 1);
  assert.equal(r.coverage.none, 0);
});

// NoData / edge
test('should not run a test with no coverage when the import rule does not link it', async t => {
  const silent = logged('b', 'assert.ok(true);');
  const cmd = `case {file} in *b.test*) env -i RUN_LOG="$RUN_LOG" ${NODE_CMD} ;; *) ${NODE_CMD} ;; esac`; // b starts with no coverage variables
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY), [B]: silent });
  const r = await runMutation(covOpts(fx, ADD, [A, B], { cmd }));
  assert.deepEqual(r.mutants.map(m => [m.result, m.tried]), [['survived', [A]]]);
  assert.deepEqual(testsRun(fx.log), ['a']);
  assert.deepEqual(r.coverage, { ...NONE, line: 1, none: 1 });
});

// ---------------------------------------------------------------- the callers that do not ask for coverage
// Others / happy
test('should give a Result with exactly the fields of today when select is imports or all and onStart is not given', async t => {
  const fx = calcRepo(t);
  for (const select of [undefined, 'imports', 'all']) {
    const r = await runMutation(calcOpts(fx, select ? { select } : {}));
    assert.deepEqual(Object.keys(r).sort(), ['available', 'blobs', 'mutants', 'pass', 'score', 'testBlobs', 'tests']);
    const fields = [...new Set(r.mutants.flatMap(m => Object.keys(m)))].sort();
    assert.deepEqual(fields, ['after', 'before', 'by', 'exit', 'file', 'id', 'line', 'op', 'quote', 'result', 'run']);
  }
});

// Others / happy
test('should run a survivor once against every linked test when select is imports', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'sub(1, 1);'), [B]: unrelated('b'), [C]: logged('c', 'assert.ok(true);') });
  const r = await runMutation(covOpts(fx, ADD, [A, B, C], { select: 'imports' }));
  assert.deepEqual(r.mutants.map(m => m.result), ['survived']);
  assert.deepEqual(testsRun(fx.log), ['a', 'b'], 'the computed import keeps b, nothing links c');
  assert.equal('coverage' in r || 'sweep' in r || 'testKeys' in r || 'tried' in r.mutants[0], false);
});

// Save / happy
test('should call onStart once before the first verdict when the first run has ended', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);') });
  const calls = [];
  const r = await runMutation(covOpts(fx, [ADD, AREA], [A], { onStart: s => calls.push(['start', s]), onProgress: p => calls.push(['progress', p.done]) }));
  assert.deepEqual(calls[0], ['start', { total: 4, blobs: { [SRC]: git(fx.repo, 'rev-parse', `HEAD:${SRC}`) }, testBlobs: { [A]: git(fx.repo, 'rev-parse', `HEAD:${A}`) }, testKeys: r.testKeys, cmd: NODE_CMD }]);
  assert.deepEqual(calls.filter(c => c[0] === 'start').length, 1);
});

// Save / edge
test('should add testKeys and tried when onStart is given with select imports', async t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY) });
  let started;
  const r = await runMutation(covOpts(fx, ADD, [A], { select: 'imports', onStart: s => { started = s; } }));
  assert.deepEqual(Object.keys(r.testKeys), [A]);
  assert.deepEqual(started.testKeys, r.testKeys);
  assert.deepEqual(r.mutants.map(m => m.tried), [[A]]);
  assert.equal('coverage' in r, false);
});

// Flag / fail
test('should throw a UsageError that names the option when its value is not valid', async t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY) });
  for (const [name, value] of [['select', 'lines'], ['hangLimit', 'short'], ['onStart', 'yes'], ['onSwept', 'yes'], ['reuse', [5]], ['reuse', 'a.json']]) {
    const r = await attempt(() => runMutation(covOpts(fx, ADD, [A], { [name]: value })));
    assert.equal(r.ok, false, `${name}=${JSON.stringify(value)}`);
    assert.ok(r.error instanceof UsageError, `${name}: ${r.error}`);
    assert.match(r.error.message, new RegExp(`\\b${name}\\b`));
  }
  assert.deepEqual(testsRun(join(fx.dir, 'runs.log')), []);
});

// ByLine / edge
test('should use a saved first run only when the choice is not by coverage', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);') }), baselineFrom = join(fx.dir, 'head.json');
  const opts = covOpts(fx, ADD, [A], { baselineFrom });
  writeFileSync(baselineFrom, JSON.stringify(headRunDoc(runIdentity({ ...opts, head: 'HEAD', link: [], extraRo: [] }), [{ file: A, exit: 0, sec: 1 }])));
  for (const [select, runs, baseline] of [['imports', 1, { reused: true }], ['coverage', 3, undefined]]) { // a saved run has no coverage; coverage also runs the killer once with no mutant
    const from = logSize(fx.log), r = await runMutation({ ...opts, env: [...opts.env], select });
    assert.deepEqual([select, logSize(fx.log) - from, r.baseline], [select, runs, baseline]);
    assert.deepEqual(verdicts(r), [[ADD, 'killed', A]]);
  }
});

// ByLine / fail
test('should not count a kill when the test fails without a mutant and without the coverage variables', async t => {
  const broken = importing('a', `${WEAK_BODY}\nif (!process.env.MUTATION_COVER_DIR) assert.fail('this part is off under coverage, and it is broken');`);
  const fx = covRepo(t, { [A]: broken, [B]: importing('b', 'assert.equal(sub(2, 1), 1); add(1, 1);') });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [A, B]));
  assert.deepEqual(verdicts(r).map(v => v.slice(0, 2)), [[ADD, 'survived'], [SUB, 'killed']]);
  assert.equal(r.mutants[1].by, B);
  assert.deepEqual(r.tests, { run: [B], notUsable: [A] });
  assert.equal(r.pass, false);
});

// ByLine / edge
test('should run a killing test only once more with no mutant when it kills several mutants', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3); assert.equal(sub(2, 1), 1); assert.equal(area(3, 2), 7);') });
  const r = await runMutation(covOpts(fx, [ADD, SUB, AREA], [A]));
  assert.ok(r.mutants.every(m => m.result === 'killed'));
  assert.equal(logSize(fx.log), 2 + r.mutants.length, 'the first run, the run without coverage, one run for each mutant');
});

// Save / fail
test('should skip every mutant and say interrupted when the runner reports a stop that nobody here asked for', async t => {
  const fx = covRepo(t, { [A]: importing('a', WEAK_BODY) });
  for (const [from, results] of [[1, ['skipped', 'skipped']], [2, ['skipped', 'skipped']], [3, ['survived', 'skipped']]]) { // at the first run; at the first mutant; at the second one
    let n = 0;
    const inproc = async o => (++n >= from ? { exit: 128, aborted: true } : runDirect(o)), seen = [];
    const r = await runMutation(covOpts(fx, [ADD, SUB], [A], { inproc, jobs: 1, onProgress: p => seen.push(p.mutant.result) }));
    assert.deepEqual([r.interrupted, r.pass, r.mutants.map(m => m.result)], [true, false, results]);
    assert.equal(n, from, 'nothing starts after the stop');
    assert.equal(seen.includes('killed') || seen.includes('timeout'), false);
  }
});

// Save / fail
test('should skip the mutant when a signal stops the run of its killer with no mutant', async t => {
  const fx = covRepo(t, { [A]: importing('a', 'assert.equal(add(2, 1), 3);') });
  let n = 0;
  const inproc = async o => (++n === 3 ? { exit: 128, aborted: true } : runDirect(o)); // the first run, the kill, then this one
  const r = await runMutation(covOpts(fx, ADD, [A], { inproc }));
  assert.deepEqual([n, r.interrupted, r.pass, r.mutants.map(m => m.result)], [3, true, false, ['skipped']]);
});

// Limit / edge
test('should try the other tests in a clean tree when a test hangs with and without a mutant', async t => {
  const hangs = importing('a', `${WEAK_BODY}\nif (!process.env.MUTATION_COVER_DIR) await new Promise(() => setInterval(Boolean, 1000));`);
  const fx = covRepo(t, { [A]: hangs, [B]: importing('b', 'assert.equal(add(2, 1), 3);') });
  const r = await runMutation(covOpts(fx, [ADD, SUB], [A, B], { timeout: 2, first: [[A]], jobs: 1 }));
  assert.deepEqual(verdicts(r), [[ADD, 'killed', B], [SUB, 'survived', undefined]]);
  assert.ok(mutantRuns(fx.log).every(x => Object.keys(x.lines).length === 1), 'the tree of the hang is not used again');
  assert.deepEqual(r.tests, { run: [B], notUsable: [A] });
});

// NoData / edge
test('should run a test at once when it imports a source that no test loaded', async t => {
  const never = "if (process.env.NEVER) await import('../src/calc.mjs');";
  const fx = covRepo(t, { [A]: logged('a', never), [B]: unrelated('b') });
  const seen = [], r = await runMutation(covOpts(fx, ADD, [A, B], { onProgress: p => seen.push([p.sweep === true, p.mutant.tried]) }));
  assert.deepEqual(seen, [[false, [A]], [true, [A, B]]], 'a by its import, b in the sweep');
  assert.deepEqual(r.sweep, { tests: 1, survivors: 1, found: 0 });
});
