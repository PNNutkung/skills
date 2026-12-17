// Unit tests for kill.mjs (ADR 0028 A24, DoD Kill): every added test kills at least one killed mutant of the sources its file imports. The runner is
// injected (runOne), so these tests start no process; the real default runner is in kill.int.test.mjs.
//   node --test skills/test-quality/kill.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { filterCmd, killCheck, loadMutation, mutantRan, ranLines } from './kill.mjs';

// the heap cap lives in the mutation skill (retro P1); a mutant run takes it from the skill loadMutation loads, as here
const { proc: { capHeap } } = await loadMutation(fileURLToPath(new URL('../mutation', import.meta.url)));

const M = (id, file, by, result = 'killed') => ({ id, file, line: 1, op: 'eq-ne', result, by });
const mutation = { mutants: [M('X-1', 'src/a.mjs', 'test/a.test.mjs'), M('X-2', 'src/a.mjs', 'test/a.test.mjs'), M('X-3', 'src/b.mjs', 'test/b.test.mjs'), M('X-4', 'src/a.mjs', null, 'survived')] };
const T = (name, file = 'test/a.test.mjs', line = 3) => ({ file, name, line });

// a runner that fails only for the given [mutant id, test name] pairs (and passes with no mutant); it records each call
const fakeRun = (kills, calls = []) => async (m, file, name) => { calls.push([m?.id ?? null, file, name]); return m && kills.some(([id, n]) => id === m.id && n === name) ? 'fail' : 'pass'; };

// a whole-file runner: the file holds `names`; a test fails when [mutant id, test name] is in kills (with no mutant: the names in broken); it records each call
const fakeFile = (names, kills, calls = [], broken = []) => async (m, file, slot, only) => {
  calls.push([m?.id ?? null, file, slot, only]);
  return { results: names.map(name => ({ name, file, status: (m ? kills.some(([id, n]) => id === m.id && n === name) : broken.includes(name)) ? 'failed' : 'passed' })) };
};

describe('the whole-file run of a test file', () => {
  // Kill / happy
  it('should run the file once per mutant and stop when every added test of the file has failed on one', async () => {
    const calls = [], one = [];
    const names = ['should a when b', 'should c when d', 'should e when f'];
    const r = await killCheck({ added: [T(names[0]), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: fakeFile(names, [['X-1', names[0]], ['X-2', names[1]]], calls), runOne: fakeRun([], one), jobs: 1 });
    assert.deepEqual(r, { findings: [], notes: [] });
    assert.deepEqual(calls.map(c => c[0]), [null, 'X-1', 'X-2']);
    assert.deepEqual(one, []);
  });

  // Kill / happy
  it('should run only the added tests that have no kill yet when the next mutant runs', async () => {
    const calls = [];
    const names = ['should a when b', 'should c when d', 'should e when f'];
    await killCheck({ added: [T(names[0]), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: fakeFile(names, [['X-1', names[0]], ['X-2', names[1]]], calls), runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(calls.map(c => [c[0], c[3]]), [[null, [names[0], names[1]]], ['X-1', [names[0], names[1]]], ['X-2', [names[1]]]]);
  });

  // Kill / happy
  it('should try only the mutants on lines the run with no mutant ran when that run gives coverage', async () => {
    const calls = [];
    const names = ['should a when b'];
    const plain = fakeFile(names, [], calls);
    const run = async (m, file, slot, only) => ({ ...await plain(m, file, slot, only), ...(!m && { ran: m => m.file === 'src/b.mjs' }) });
    const r = await killCheck({ added: [T(names[0])], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(calls.map(c => [c[0], c[3]]), [[null, names], ['X-3', names], [null, names]]);
    assert.match(r.findings[0].message, /kills none of the 3 killed mutants/);
  });

  // Kill / edge
  it('should note a test and give no finding when its own run with no mutant covered no line of a killed mutant', async () => {
    const calls = [];
    const names = ['should a when b', 'should c when d'];
    const plain = fakeFile(names, [], calls);
    // the run of both tests covers src/b.mjs; alone, the first covers nothing and the second covers src/b.mjs
    const cover = only => (only.length > 1 || only[0] === names[1] ? m => m.file === 'src/b.mjs' : () => false);
    const run = async (m, file, slot, only) => ({ ...await plain(m, file, slot, only), ...(!m && { ran: cover(only) }) });
    const r = await killCheck({ added: [T(names[0]), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(r.findings.map(f => [f.line, f.message]), [[9, 'should c when d kills none of the 3 killed mutants of the sources its file imports']]);
    assert.deepEqual(r.notes, ['test/a.test.mjs:3 should a when b: no mutant on the lines it ran; not checked by Kill']);
    assert.deepEqual(calls.map(c => [c[0], c[3]]), [[null, names], ['X-3', names], [null, [names[0]]], [null, [names[1]]]]);
  });

  // Kill / fail
  it('should flag the test as not run when its own run with no mutant throws', async () => {
    const names = ['should a when b', 'should c when d'];
    const plain = fakeFile(names, []);
    const run = async (m, file, slot, only) => {
      if (!m && only.length === 1 && only[0] === names[0]) throw new Error('the runner died');
      return { ...await plain(m, file, slot, only), ...(!m && { ran: () => true }) };
    };
    const r = await killCheck({ added: [T(names[0]), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual([r.findings.map(f => f.message), r.notes], [['should a when b could not run for the kill check: the runner died', 'should c when d kills none of the 3 killed mutants of the sources its file imports'], []]);
  });

  // Kill / edge
  it('should list the notes in the order of the added tests when the run of the first one ends last', { timeout: 5000 }, async () => {
    const names = ['should a when b', 'should c when d'];
    const plain = fakeFile(names, []);
    // the run of both tests covers src/b.mjs; alone, neither covers a line, and the first one's run waits for the second's to end, so it ends last
    let secondEnded;
    const second = new Promise(r => { secondEnded = r; });
    const run = async (m, file, slot, only) => {
      if (!m && only.length === 1 && only[0] === names[0]) await second;
      const r = { ...await plain(m, file, slot, only), ...(!m && { ran: only.length > 1 ? x => x.file === 'src/b.mjs' : () => false }) };
      if (!m && only.length === 1 && only[0] === names[1]) setImmediate(secondEnded);
      return r;
    };
    const r = await killCheck({ added: [T(names[0]), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: run, runOne: fakeRun([]), jobs: 2 });
    assert.deepEqual(r.notes, [3, 9].map((l, i) => `test/a.test.mjs:${l} ${names[i]}: no mutant on the lines it ran; not checked by Kill`));
  });

  // Kill / happy
  it('should count every test that failed in one run when one mutant fails two added tests', async () => {
    const calls = [];
    const names = ['should a when b', 'should c when d'];
    const r = await killCheck({ added: names.map(n => T(n)), mutation, runFile: fakeFile(names, [['X-1', names[0]], ['X-1', names[1]]], calls), runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual([r.findings, calls.map(c => c[0])], [[], [null, 'X-1']]);
  });

  // Kill / fail
  it('should give a Kill finding for each added test when it passes in every whole-file run', async () => {
    const calls = [];
    const names = ['should a when b', 'should c when d'];
    const r = await killCheck({ added: [T(names[0], 'test/a.test.mjs', 3), T(names[1], 'test/a.test.mjs', 9)], mutation, runFile: fakeFile(names, [['X-2', names[0]]], calls), runOne: fakeRun([]), reaches: (t, src) => src === 'src/a.mjs', jobs: 1 });
    assert.deepEqual(r.findings.map(f => [f.check, f.line]), [['Kill', 9]]);
    assert.match(r.findings[0].message, /should c when d kills none of the 2 killed mutants/);
    assert.deepEqual(calls.map(c => c[0]), [null, 'X-1', 'X-2']);
  });

  // Kill / fail
  it('should give a Kill finding when the test fails in the whole-file run with no mutant', async () => {
    const names = ['should a when b', 'should c when d'];
    const r = await killCheck({ added: names.map((n, i) => T(n, 'test/a.test.mjs', 3 + i)), mutation, runFile: fakeFile(names, [['X-1', names[1]]], [], [names[0]]), runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(r.findings.map(f => f.line), [3]);
    assert.match(r.findings[0].message, /should a when b fails with no mutant/);
  });

  // Kill / edge
  it('should note a test and run no mutant for it when the run with no mutant skips it', async () => {
    const calls = [];
    const run = async (m, file) => { calls.push(m?.id ?? null); return { results: [{ name: 'should a when b', file, status: 'skipped' }] }; };
    const r = await killCheck({ added: [T('should a when b')], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual([r.findings, calls], [[], [null]]);
    assert.deepEqual(r.notes, ['test/a.test.mjs: should a when b was skipped in the run, so the kill check could not check it']);
  });

  // Kill / edge
  it('should run a test alone by name when the whole-file results do not name it', async () => {
    const calls = [], one = [];
    const r = await killCheck({ added: [T('should a when b'), T('should z when y', 'test/a.test.mjs', 9)], mutation, runFile: fakeFile(['should a when b'], [['X-1', 'should a when b']], calls), runOne: fakeRun([['X-2', 'should z when y']], one), jobs: 1 });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(calls.map(c => c[0]), [null, 'X-1']);
    assert.deepEqual(one.map(c => [c[0], c[2]]), [[null, 'should z when y'], ['X-1', 'should z when y'], ['X-2', 'should z when y']]);
  });

  // Kill / edge
  it('should match each run of a test when its name is a template the loop fills in', async () => {
    const calls = [];
    const name = 'should read ${file} when it is listed';
    const run = async (m, file, slot, only) => { calls.push(only); return { results: ['a.txt', 'b.txt'].map(f => ({ name: `should read ${f} when it is listed`, file, status: m?.id === 'X-2' && f === 'b.txt' ? 'failed' : 'passed' })) }; };
    const r = await killCheck({ added: [T(name)], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual([r.findings, calls.length], [[], 3]);
  });

  // Kill / edge
  it('should match a pytest result whose name carries parameters when the test is parametrized', async () => {
    const run = async (m, file) => ({ results: [{ name: 'test_total[1-2]', file, status: m ? 'failed' : 'passed' }] });
    const r = await killCheck({ added: [T('test_total', 'test/test_a.py')], mutation: { mutants: [M('X-1', 'src/a.py', 'test/test_a.py')] }, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(r.findings, []);
  });

  // Kill / edge
  it('should run each test alone by name and say so when the runner gives no per-test results', async () => {
    const one = [];
    const r = await killCheck({ added: [T('should a when b')], mutation, runFile: async () => ({ results: null }), runOne: fakeRun([['X-1', 'should a when b']], one), jobs: 1 });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(one.map(c => c[0]), [null, 'X-1']);
    assert.match(r.notes[0], /test\/a\.test\.mjs: no per-test results.*by name/);
  });

  // Kill / fail
  it('should give each added test of the file the error when a whole-file run throws', async () => {
    const run = async m => { if (m) throw new Error('mutant X-1 is gone'); return { results: [{ name: 'should a when b', status: 'passed' }, { name: 'should c when d', status: 'passed' }] }; };
    const r = await killCheck({ added: [T('should a when b'), T('should c when d', 'test/a.test.mjs', 9)], mutation, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(r.findings.map(f => f.line), [3, 9]);
    assert.ok(r.findings.every(f => /could not run for the kill check: mutant X-1 is gone/.test(f.message)));
  });

  // Kill / happy
  it('should take the files in turn, first file first, when two files still have a test with no kill', async () => {
    const calls = [];
    const two = { mutants: [M('X-1', 'src/a.mjs', 'test/a.test.mjs'), M('X-2', 'src/a.mjs', 'test/b.test.mjs'), M('X-3', 'src/a.mjs', null)] };
    const run = (m, file, slot) => fakeFile(['should a when b'], [['X-3', 'should a when b']], calls)(m, file, slot);
    const r = await killCheck({ added: [T('should a when b'), T('should a when b', 'test/b.test.mjs')], mutation: two, runFile: run, runOne: fakeRun([]), jobs: 1 });
    assert.deepEqual(r.findings, []);
    assert.deepEqual(calls.map(c => `${c[1]} ${c[0]}`), ['test/a.test.mjs null', 'test/b.test.mjs null', 'test/a.test.mjs X-1', 'test/b.test.mjs X-2', 'test/a.test.mjs X-2', 'test/b.test.mjs X-1', 'test/a.test.mjs X-3', 'test/b.test.mjs X-3']);
  });

  // Kill / happy
  it('should hand the mutants of one file to all workers, each with its own slot, when jobs is above one', async () => {
    const calls = [];
    const names = ['should a when b'];
    let open = 0, most = 0;
    const run = async (m, file, slot) => { open++; most = Math.max(most, open); await new Promise(res => setTimeout(res, 5)); open--; return fakeFile(names, [['X-2', names[0]]], calls)(m, file, slot); };
    const r = await killCheck({ added: [T(names[0])], mutation, runFile: run, runOne: fakeRun([]), jobs: 2 });
    assert.deepEqual(r.findings, []);
    assert.equal(most, 2);
    assert.deepEqual(new Set(calls.filter(c => c[0]).map(c => c[2])), new Set([0, 1]));
  });
});

describe('the lines a run ran, from V8 coverage', () => {
  const TEXT = 'export function f(x) {\n  if (x) {\n    return 1;\n  }\n  return 2;\n}\nf(0);\n';
  const fn = (s, e, count) => ({ startOffset: s, endOffset: e, count });
  const at = (text, piece) => text.indexOf(piece);
  const doc = (url, ranges) => ({ result: [{ url, functions: [{ ranges }] }] });
  const root = '/r';

  // Kill / happy
  it('should list the lines with code that ran when an inner block has a zero count', () => {
    const ranges = [fn(0, TEXT.length, 1), fn(at(TEXT, 'export'), at(TEXT, '\nf(0)'), 1), fn(at(TEXT, '{\n    return 1'), at(TEXT, '\n  return 2'), 0)];
    const out = ranLines([doc('file:///r/src/f.mjs', ranges)], root, () => TEXT);
    assert.deepEqual([...out.lines.get('src/f.mjs')].sort(), [1, 2, 5, 6, 7]);
    assert.deepEqual([...out.all], []);
  });

  // Kill / edge
  it('should let the smaller range decide when coverage lists an inner range before the outer one', () => {
    const text = 'a\n  b\n  c\n';
    const out = ranLines([doc('file:///r/x.mjs', [fn(at(text, '  c'), text.length, 0), fn(0, text.length, 1)])], root, () => text);
    assert.deepEqual([...out.lines.get('x.mjs')].sort(), [1, 2]);
  });

  // Kill / fail
  it('should count a mutant as not run when only the declaration around its changed text ran', () => {
    const text = 'export function f(a = true) {\n  return a;\n}\n';
    const out = ranLines([doc('file:///r/f.mjs', [fn(0, text.length, 1), fn(at(text, 'function'), at(text, '}') + 1, 0)])], root, () => text);
    assert.deepEqual([...out.lines.get('f.mjs')], [1], 'the line counts: export ran');
    assert.equal(mutantRan(text, out.chars.get('f.mjs'), 1, 'export function f(a = false) {'), false);
    assert.equal(mutantRan(text, out.chars.get('f.mjs'), 1, 'xport function f(a = true) {'), true);
  });

  // Kill / edge
  it('should look at the char where text is only added when a mutant inserts text', () => {
    const text = 'x(a);\nif (b) y();\n';
    const ran = new Uint8Array(text.length).fill(1, 0, 6);
    assert.deepEqual([mutantRan(text, ran, 1, 'x(!a);'), mutantRan(text, ran, 2, 'if (!b) y();')], [true, false]);
  });

  // Kill / edge
  it('should look at the first char when a mutant changes the first char of the line', () => {
    const ran = Uint8Array.from([1, 0, 0]);
    assert.equal(mutantRan('ab\n', ran, 1, 'xb'), true);
  });

  // Kill / edge
  it('should look at every removed char when a mutant deletes text from the middle of the line', () => {
    const ran = Uint8Array.from([0, 0, 1, 0, 0]);
    assert.equal(mutantRan('abcd\n', ran, 1, 'ad'), true);
  });

  // Kill / fail
  it('should look only at the char after the insert point when text is added and the next line ran', () => {
    const ran = Uint8Array.from([0, 0, 1, 1, 1, 1]);
    assert.equal(mutantRan('ab\ncd\n', ran, 1, 'aXb'), false);
  });

  // Kill / edge
  it('should join the lines of a file when two processes ran it', () => {
    const a = doc('file:///r/src/f.mjs', [fn(0, TEXT.length, 1), fn(at(TEXT, '{\n    return 1'), at(TEXT, '\n  return 2'), 0)]);
    const b = doc('file:///r/src/f.mjs', [fn(0, TEXT.length, 1), fn(at(TEXT, '\n  return 2'), at(TEXT, '\n}\nf(0)'), 0)]);
    assert.deepEqual([...ranLines([a, b], root, () => TEXT).lines.get('src/f.mjs')].sort(), [1, 2, 3, 4, 5, 6, 7]);
  });

  // Kill / edge
  it('should leave out files outside the root and node internals when coverage lists them', () => {
    const out = ranLines([doc('node:internal/x', [fn(0, 5, 1)]), doc('file:///other/src/f.mjs', [fn(0, 5, 1)])], root, () => TEXT);
    assert.deepEqual([out.lines.size, out.all.size], [0, 0]);
  });

  // Kill / edge
  it('should leave out a file when its text cannot be read', () => {
    const out = ranLines([doc('file:///r/gone.mjs', [fn(0, 5, 1)])], root, () => null);
    assert.deepEqual([out.lines.size, out.all.size], [0, 0]);
  });

  // Kill / fail
  it('should count every line of a file as run when its ranges do not fit its text', () => {
    const out = ranLines([doc('file:///r/src/f.mjs', [fn(0, TEXT.length + 40, 1)])], root, () => TEXT);
    assert.deepEqual([[...out.all], out.lines.has('src/f.mjs')], [['src/f.mjs'], false]);
  });
});

describe('the heap cap of a mutant run', () => {
  // Kill / happy
  it('should add the heap cap to NODE_OPTIONS when the environment sets none', () => {
    assert.equal(capHeap({ A: '1' }).NODE_OPTIONS, '--max-old-space-size=2048');
    assert.equal(capHeap({ NODE_OPTIONS: '--enable-source-maps' }).NODE_OPTIONS, '--enable-source-maps --max-old-space-size=2048');
    assert.equal(capHeap({ A: '1' }).A, '1');
  });

  // Kill / edge
  it('should keep the caller heap size when NODE_OPTIONS sets one at or under the cap', () => {
    assert.equal(capHeap({ NODE_OPTIONS: '--max-old-space-size=1024' }).NODE_OPTIONS, '--max-old-space-size=1024');
    assert.equal(capHeap({ NODE_OPTIONS: '--max-old-space-size=2048' }).NODE_OPTIONS, '--max-old-space-size=2048');
  });

  // Kill / fail
  it('should lower the heap size to the cap when NODE_OPTIONS sets a larger one', () => {
    assert.equal(capHeap({ NODE_OPTIONS: '--use-openssl-ca --max-old-space-size=8192 --trace-warnings' }).NODE_OPTIONS, '--use-openssl-ca --max-old-space-size=2048 --trace-warnings');
  });
});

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
  it('should note the test and give no finding when no killed mutant of an imported source exists', async () => {
    const r = await killCheck({ added: [T('should a when b')], mutation: { mutants: [M('X-4', 'src/a.mjs', null, 'survived')] }, runOne: fakeRun([]) });
    assert.deepEqual(r, { findings: [], notes: ['test/a.test.mjs:3 should a when b: no mutant on the lines it ran; not checked by Kill'] });
  });

  // Kill / edge
  it('should note the test without running it when the mutation result lists no mutants', async () => {
    const calls = [];
    const r = await killCheck({ added: [T('should a when b')], mutation: {}, runOne: fakeRun([], calls) });
    assert.deepEqual([r.findings, r.notes], [[], ['test/a.test.mjs:3 should a when b: no mutant on the lines it ran; not checked by Kill']]);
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

  // Kill / happy
  it('should run each named test when the runner is given several names', () => {
    assert.deepEqual(filterCmd('node --test {file}', ['a', 'b.c']), { cmd: "node --test '--test-name-pattern=a$' '--test-name-pattern=b\\.c$' {file}", whole: false });
    assert.deepEqual(filterCmd('npx vitest run {file}', ['a', 'b']), { cmd: "npx vitest run {file} -t 'a$|b$'", whole: false });
    assert.deepEqual(filterCmd('npx jest {file}', ['a', 'b']), { cmd: "npx jest {file} -t 'a$|b$'", whole: false });
    assert.deepEqual(filterCmd('pytest {file}', ['test_a', 'test_b']), { cmd: "pytest {file} -k 'test_a or test_b'", whole: false });
  });

  // Kill / edge
  it('should match any text for each ${...} part when the name is a template', () => {
    assert.deepEqual(filterCmd('node --test {file}', 'should read ${f} (x) when ${g}'), { cmd: "node --test '--test-name-pattern=should read .* \\(x\\) when .*$' {file}", whole: false });
  });

  // Kill / fail
  it('should run the whole file and say so when the runner cannot filter by name', () => {
    assert.deepEqual(filterCmd('node {file}', 'x'), { cmd: 'node {file}', whole: true });
  });
});
