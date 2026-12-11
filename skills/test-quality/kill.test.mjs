// Unit tests for kill.mjs (ADR 0028 A24, DoD Kill): every added test kills at least one killed mutant of the sources its file imports. The runner is
// injected (runOne), so these tests start no process; the real default runner is in kill.int.test.mjs.
//   node --test skills/test-quality/kill.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { filterCmd, killCheck } from './kill.mjs';

const M = (id, file, by, result = 'killed') => ({ id, file, line: 1, op: 'eq-ne', result, by });
const mutation = { mutants: [M('X-1', 'src/a.mjs', 'test/a.test.mjs'), M('X-2', 'src/a.mjs', 'test/a.test.mjs'), M('X-3', 'src/b.mjs', 'test/b.test.mjs'), M('X-4', 'src/a.mjs', null, 'survived')] };
const T = (name, file = 'test/a.test.mjs', line = 3) => ({ file, name, line });

// a runner that fails only for the given [mutant id, test name] pairs (and passes with no mutant); it records each call
const fakeRun = (kills, calls = []) => async (m, file, name) => { calls.push([m?.id ?? null, file, name]); return m && kills.some(([id, n]) => id === m.id && n === name) ? 'fail' : 'pass'; };

describe('a test that kills a mutant', () => {
  // Kill / happy
  it('should give no finding when the test fails on one of the killed mutants', async () => {
    const calls = [];
    const r = await killCheck({ added: [T('should a when b')], mutation, runOne: fakeRun([['X-2', 'should a when b']], calls) });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(calls, [[null, 'test/a.test.mjs', 'should a when b'], ['X-1', 'test/a.test.mjs', 'should a when b'], ['X-2', 'test/a.test.mjs', 'should a when b']]);
  });

  // Kill / edge
  it('should run nothing when the mutation result already names the test as a killer', async () => {
    const calls = [];
    const m = { mutants: [{ ...M('X-1', 'src/a.mjs', 'test/a.test.mjs'), byTest: 'should a when b' }] };
    const r = await killCheck({ added: [T('should a when b')], mutation: m, runOne: fakeRun([], calls) });
    assert.deepEqual([r.findings, calls], [[], []]);
  });

  // Kill / edge
  it('should try the mutants its own file killed first when other files killed others', async () => {
    const calls = [];
    await killCheck({ added: [T('should b when c', 'test/b.test.mjs')], mutation, runOne: fakeRun([['X-3', 'should b when c']], calls) });
    assert.deepEqual(calls.map(c => c[0]), [null, 'X-3']);
  });
});

describe('a test that kills no mutant', () => {
  // Kill / fail
  it('should give a Kill finding when the test passes on every killed mutant it reaches', async () => {
    const calls = [];
    const r = await killCheck({ added: [T('should a when b')], mutation, runOne: fakeRun([['X-3', 'should a when b']], calls), reaches: (t, src) => src === 'src/a.mjs' });
    assert.deepEqual(r.findings.map(f => [f.check, f.file, f.line]), [['Kill', 'test/a.test.mjs', 3]]);
    assert.match(r.findings[0].message, /should a when b.*none of the 2 killed mutants/);
    assert.match(r.findings[0].fix, /assert/);
    assert.deepEqual(calls.map(c => c[0]), [null, 'X-1', 'X-2']);
  });

  // Kill / fail
  it('should give a Kill finding when no killed mutant of an imported source exists', async () => {
    const r = await killCheck({ added: [T('should a when b')], mutation: { mutants: [M('X-4', 'src/a.mjs', null, 'survived')] }, runOne: fakeRun([]) });
    assert.match(r.findings[0].message, /no killed mutant/);
  });

  // Kill / edge
  it('should give a Kill finding without running the test when the mutation result lists no mutants', async () => {
    const calls = [];
    const r = await killCheck({ added: [T('should a when b')], mutation: {}, runOne: fakeRun([], calls) });
    assert.deepEqual(r.findings.map(f => [f.check, f.line]), [['Kill', 3]]);
    assert.match(r.findings[0].message, /no killed mutant/);
    assert.deepEqual(calls, []);
  });

  // Kill / fail
  it('should give a Kill finding when the test fails with no mutant applied', async () => {
    const r = await killCheck({ added: [T('should a when b')], mutation, runOne: async () => 'fail' });
    assert.match(r.findings[0].message, /fails with no mutant/);
  });

  // Kill / edge
  it('should give a Kill finding with the error when the runner throws', async () => {
    const r = await killCheck({ added: [T('should a when b')], mutation, runOne: async () => { throw new Error('boom'); } });
    assert.match(r.findings[0].message, /could not run.*boom/);
  });
});

describe('the run of many tests', () => {
  // Kill / happy
  it('should check each test on its own and collect the runner notes once when tests run in parallel', async () => {
    const run = async (m, file, name) => ({ result: m && name === 'should a when b' ? 'fail' : 'pass', note: 'test/a.test.mjs: whole file run' });
    const r = await killCheck({ added: [T('should a when b'), T('should c when d', 'test/a.test.mjs', 9)], mutation, runOne: run, jobs: 2 });
    assert.deepEqual(r.findings.map(f => f.line), [9]);
    assert.deepEqual(r.notes, ['test/a.test.mjs: whole file run']);
  });

  // Kill / edge
  it('should give nothing when no test was added', async () => {
    assert.deepEqual(await killCheck({ added: [], mutation, runOne: fakeRun([]) }), { findings: [], notes: [] });
  });
});

describe('the name filter of a runner', () => {
  // Kill / happy
  it('should run one test by name when the runner is node --test, vitest, jest or pytest', () => {
    assert.deepEqual(filterCmd('node --test {file}', 'should a (b) when c'), { cmd: "node --test '--test-name-pattern=should a \\(b\\) when c$' {file}", whole: false });
    assert.deepEqual(filterCmd('npx vitest run {file}', 'x.y'), { cmd: "npx vitest run {file} -t 'x\\.y$'", whole: false });
    assert.deepEqual(filterCmd('npx jest {file}', 'x'), { cmd: "npx jest {file} -t 'x$'", whole: false });
    assert.deepEqual(filterCmd('python3 -m pytest {file}', 'test_x'), { cmd: 'python3 -m pytest {file} -k test_x', whole: false });
  });

  // Kill / fail
  it('should run the whole file and say so when the runner cannot filter by name', () => {
    assert.deepEqual(filterCmd('node {file}', 'x'), { cmd: 'node {file}', whole: true });
  });
});
