// ADR 0042: coverage.mjs on hand-written coverage documents: what a test run is asked to write, how the documents are read, and which tests reach a line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MUTATION_DIR } from './fixtures/repo.mjs';
import { CALC3, SRC, realTemp } from './fixtures/coverage.mjs';
import { DOC_BYTES_MAX, byLine, coverageRun, reached, readCoverage, testsReaching } from './coverage.mjs';

const HOOK = join(MUTATION_DIR, 'pyhook');
/** a tree and an empty folder for the documents of one test run */
function folders(t) {
  const root = realTemp(t), tree = join(root, 'tree'), dir = join(root, 'cover');
  mkdirSync(tree); mkdirSync(dir);
  return { root, tree, dir };
}
const range = (startOffset, endOffset, count) => ({ startOffset, endOffset, count });
const script = (url, ...functions) => ({ url, functions: functions.map(ranges => ({ functionName: '', isBlockCoverage: true, ranges })) });
let serial = 0;
const node = (dir, ...result) => writeFileSync(join(dir, `coverage-1-${++serial}-0.json`), JSON.stringify({ result }));
const python = (dir, doc) => writeFileSync(join(dir, `py-1-${++serial}.json`), JSON.stringify(doc));

const span = (text, from, to) => [text.indexOf(from), text.indexOf(to, text.indexOf(from)) + to.length];
const ADD = span(CALC3, 'function add', '}'), SUB = span(CALC3, 'function sub', '}'), AREA = span(CALC3, 'function area', '}');
/** the functions of CALC3 as V8 lists them; counts: how often add, sub and area ran */
const calc = (add, sub, area) => [[range(0, CALC3.length, 1)], [range(...ADD, add)], [range(...SUB, sub)], [range(...AREA, area)]];
const linesOf = (record, text) => text.split('\n').map((_, i) => i + 1).filter(n => reached(record, text, n));
/** the record of one file after one run with these functions */
function recordOf(t, functions, file = SRC) {
  const { tree, dir } = folders(t);
  node(dir, script(pathToFileURL(join(tree, file)).href, ...functions));
  return readCoverage(dir, tree).files.get(file);
}

// ---------------------------------------------------------------- coverageRun
// ByLine / happy
test('should name the folder, the tree and the Python hook when a test run is asked for coverage', () => {
  assert.deepEqual(coverageRun('/c', '/t', ['A=1']).sort(), ['MUTATION_COVER_DIR=/c', 'MUTATION_COVER_ROOT=/t', 'NODE_V8_COVERAGE=/c', `PYTHONPATH=${HOOK}${delimiter}/t`]);
});

// Python / edge
test('should keep the PYTHONPATH of the caller after the hook when env has one', () => {
  assert.ok(coverageRun('/c', '/t', ['PYTHONPATH=/x:/y']).includes(`PYTHONPATH=${HOOK}${delimiter}/x:/y`));
});

// ---------------------------------------------------------------- readCoverage: Node
// ByLine / happy
test('should reach only the lines of the functions that ran when Node wrote one document', t => {
  const { tree, dir } = folders(t);
  node(dir, script(pathToFileURL(join(tree, SRC)).href, ...calc(3, 0, 1)));
  const got = readCoverage(dir, tree);
  assert.deepEqual([[...got.files.keys()], got.state, got.js, got.py], [[SRC], 'ok', 'ok', 'ok']);
  const lines = linesOf(got.files.get(SRC), CALC3);
  assert.deepEqual([1, 2, 3, 6, 7, 8, 11, 12, 13].map(n => [n, lines.includes(n)]), [[1, true], [2, true], [3, true], [6, true], [7, false], [8, false], [11, true], [12, true], [13, true]]);
});

// ByLine / edge
test('should join the documents when a test started more than one process', t => {
  const { tree, dir } = folders(t), url = pathToFileURL(join(tree, SRC)).href;
  node(dir, script(url, ...calc(1, 0, 0)));
  node(dir, script(url, ...calc(0, 1, 0)));
  const rec = readCoverage(dir, tree).files.get(SRC);
  assert.deepEqual([2, 7, 12].map(n => reached(rec, CALC3, n)), [true, true, false]);
});

// ByLine / edge
test('should cut the query and the hash when a module was loaded under more than one URL', t => {
  const { tree, dir } = folders(t), url = pathToFileURL(join(tree, SRC)).href;
  node(dir, script(`${url}?v=1`, ...calc(1, 0, 0)), script(`${url}#x`, ...calc(0, 1, 0)));
  const { files } = readCoverage(dir, tree);
  assert.deepEqual([...files.keys()], [SRC]);
  assert.deepEqual([2, 7, 12].map(n => reached(files.get(SRC), CALC3, n)), [true, true, false]);
});

// ByLine / edge
test('should read an absolute path and a name with a space when Node wrote them', t => {
  const { tree, dir } = folders(t);
  node(dir, script(join(tree, 'src/a.cjs'), ...calc(1, 1, 1)), script(pathToFileURL(join(tree, 'src/my file.mjs')).href, ...calc(1, 1, 1)));
  assert.deepEqual([...readCoverage(dir, tree).files.keys()].sort(), ['src/a.cjs', 'src/my file.mjs']);
});

// ByLine / edge
test('should leave out files when they are outside the tree, in node_modules or not on disk paths', t => {
  const { root, tree, dir } = folders(t), all = calc(1, 1, 1);
  node(dir, script(pathToFileURL(join(root, 'tree-2/a.mjs')).href, ...all), script(pathToFileURL(join(tree, 'node_modules/x/a.mjs')).href, ...all), script(pathToFileURL(join(tree, '../b.mjs')).href, ...all),
    script('node:fs', ...all), script('data:text/javascript,1', ...all), script('', ...all), script('evalmachine.<anonymous>', ...all), script('file://other-host/a.mjs', ...all));
  const got = readCoverage(dir, tree);
  assert.deepEqual([[...got.files.keys()], got.state], [[], 'ok']);
});

// ByLine / edge
test('should find the files of the tree when the tree is given through a symlink', t => {
  // cwd: linked
  const { root, tree, dir } = folders(t), link = join(root, 'link');
  symlinkSync(tree, link);
  mkdirSync(join(tree, 'src'));
  writeFileSync(join(tree, SRC), CALC3);
  node(dir, script(pathToFileURL(join(tree, SRC)).href, ...calc(1, 0, 0)));
  assert.deepEqual([...readCoverage(dir, link).files.keys()], [SRC]);
});

// NoData / happy
test('should say none when the folder is empty or missing', t => {
  const { root, tree, dir } = folders(t);
  for (const d of [dir, join(root, 'missing')]) {
    const got = readCoverage(d, tree);
    assert.deepEqual([got.files.size, got.state, got.js, got.py], [0, 'none', 'none', 'none']);
  }
});

// NoData / fail
test('should say partial for JavaScript only when a document of Node is broken', t => {
  for (const text of ['', '{"result": [', 'null', '[]', '{}', '{"result": 5}']) {
    const { tree, dir } = folders(t);
    writeFileSync(join(dir, 'coverage-1-2-3.json'), text);
    const got = readCoverage(dir, tree);
    assert.deepEqual([got.state, got.js, got.py], ['partial', 'partial', 'ok'], JSON.stringify(text));
  }
});

// NoData / edge
test('should keep the good documents when another one is broken', t => {
  const { tree, dir } = folders(t);
  node(dir, script(pathToFileURL(join(tree, SRC)).href, ...calc(1, 0, 0)));
  writeFileSync(join(dir, 'coverage-9-9-9.json'), '{');
  const got = readCoverage(dir, tree);
  assert.equal(got.state, 'partial');
  assert.deepEqual([2, 7].map(n => reached(got.files.get(SRC), CALC3, n)), [true, false]);
});

// BoxRecord / fail
test('should say partial and read less when documents are over the size limits', t => {
  const { tree, dir } = folders(t), text = JSON.stringify({ result: [script(pathToFileURL(join(tree, SRC)).href, ...calc(1, 1, 1))] }), size = Buffer.byteLength(text);
  for (const n of [1, 2]) writeFileSync(join(dir, `coverage-${n}-1-0.json`), text);
  const at = limits => { const got = readCoverage(dir, tree, limits); return [got.state, got.files.size]; };
  assert.deepEqual(at({ docMax: size, folderMax: 2 * size }), ['ok', 1], 'exactly at both limits');
  assert.deepEqual(at({ docMax: size - 1 }), ['partial', 0]);
  assert.deepEqual(at({ folderMax: 2 * size - 1 }), ['partial', 1], 'the first one still counts');
});

// BoxRecord / edge
test('should skip a document of tested code when it is larger than the default limit', t => {
  const { tree, dir } = folders(t);
  writeFileSync(join(dir, 'coverage-1-1-0.json'), '{"result":[]}'.padEnd(DOC_BYTES_MAX + 1));
  assert.equal(readCoverage(dir, tree).state, 'partial');
});

// NoData / edge
test('should ignore symlinks, folders and other files when it reads the folder', t => {
  const { root, tree, dir } = folders(t);
  writeFileSync(join(root, 'real.json'), JSON.stringify({ result: [script(pathToFileURL(join(tree, SRC)).href, ...calc(1, 1, 1))] }));
  symlinkSync(join(root, 'real.json'), join(dir, 'coverage-1-1-1.json'));
  mkdirSync(join(dir, 'coverage-2-2-2.json'));
  mkdirSync(join(dir, 'py-2.json'));
  writeFileSync(join(dir, 'notes.txt'), 'x');
  const got = readCoverage(dir, tree);
  assert.deepEqual([got.files.size, got.state], [0, 'none']);
});

// ---------------------------------------------------------------- readCoverage: Python
const PY = 'src/calc.py', PY_SRC = 'def add(a, b):\n    r = a + b\n    # note\n    return r\n\ndef sub(a, b):\n    return a - b\n';
// Python / happy
test('should reach the statements that ran when coverage.py wrote the document', t => {
  const { tree, dir } = folders(t);
  python(dir, { state: 'ok', files: { [PY]: { statements: [1, 2, 4, 6, 7], ran: [1, 2, 4, 6] } } });
  const got = readCoverage(dir, tree);
  assert.deepEqual([[...got.files.keys()], got.state, got.js, got.py], [[PY], 'ok', 'ok', 'ok']);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(n => reached(got.files.get(PY), PY_SRC, n)), [true, true, true, true, true, true, false]);
});

// Python / edge
test('should join the statements when two Python processes ran the file', t => {
  const { tree, dir } = folders(t), statements = [1, 2, 4, 6, 7];
  python(dir, { state: 'ok', files: { [PY]: { statements, ran: [1, 2, 4, 6] } } });
  python(dir, { state: 'ok', files: { [PY]: { statements, ran: [1, 6, 7] } } });
  const rec = readCoverage(dir, tree).files.get(PY);
  assert.deepEqual([2, 7].map(n => reached(rec, PY_SRC, n)), [true, true]);
});

// Python / fail
test('should say nocov for Python only when coverage.py is missing', t => {
  const { tree, dir } = folders(t);
  python(dir, { state: 'nocov' });
  node(dir, script(pathToFileURL(join(tree, SRC)).href, ...calc(1, 0, 0)));
  const got = readCoverage(dir, tree);
  assert.deepEqual([got.state, got.js, got.py, got.files.has(SRC)], ['nocov', 'ok', 'nocov', true]);
});

// Python / edge
test('should keep the worst state when Python processes say different things', t => {
  const { tree, dir } = folders(t);
  python(dir, { state: 'ok', files: {} });
  python(dir, { state: 'nocov' });
  assert.deepEqual(['py', 'state'].map(k => readCoverage(dir, tree)[k]), ['nocov', 'nocov']);
  python(dir, { state: 'partial', files: { [PY]: { statements: [1], ran: [1] } } });
  const got = readCoverage(dir, tree);
  assert.deepEqual([got.js, got.py, got.state], ['ok', 'partial', 'partial']);
});

// ---------------------------------------------------------------- reached
// ByLine / edge
test('should use the innermost range when a block inside a function did not run', t => {
  const text = 'export function f(x) {\n  if (x) {\n    x += 1;\n  }\n  return x;\n}\n';
  const block = [text.indexOf('{\n    x'), text.indexOf('  }\n') + 3];
  const rec = recordOf(t, [[range(0, text.length, 1)], [range(7, text.lastIndexOf('}') + 1, 2), range(...block, 0)]]);
  assert.deepEqual(linesOf(rec, text).filter(n => n < 7), [1, 2, 4, 5, 6].filter(n => n !== 4 || reached(rec, text, 4)));
  assert.equal(reached(rec, text, 3), false);
});

// ByLine / edge
test('should reach a line when only the last character before it lies in code that ran', t => {
  const text = 'a();\n\nb();\n'; // b() has count 0, the ; before it ran
  const rec = recordOf(t, [[range(0, text.length, 1), range(text.indexOf('b'), text.length, 0)]]);
  assert.equal(reached(rec, text, 3), true);
  const cut = recordOf(t, [[range(0, text.length, 1), range(3, text.length, 0)]]);
  assert.equal(reached(cut, text, 3), false);
});

// ByFile / edge
test('should reach every line when the positions do not fit the text', t => {
  const rec = recordOf(t, calc(0, 0, 0));
  assert.equal(reached(rec, CALC3, 2), false);
  assert.equal(reached(rec, `${CALC3}\n`, 2), true, 'one character more than the largest range end');
  assert.equal(reached(rec, CALC3.slice(0, -1), 2), true, 'one character less');
});

// ---------------------------------------------------------------- testsReaching
const T1 = 't1.mjs', T2 = 't2.mjs', T3 = 't3.mjs';
/** the readCoverage result of one test whose run called add and sub so often (null: it did not load the file) */
function ran(t, counts, { file = SRC, extra } = {}) {
  const { tree, dir } = folders(t);
  node(dir, script(pathToFileURL(join(tree, counts ? file : 'other.mjs')).href, ...calc(...counts ?? [1, 1, 1])));
  extra?.(dir);
  return readCoverage(dir, tree);
}
const silent = t => { const { tree, dir } = folders(t); return readCoverage(dir, tree); };
const at = (line, file = SRC, text = CALC3) => ({ file, line, text });

// ByLine / happy
test('should pick the tests that ran the line and leave the other linked ones when each test has a record', t => {
  const records = new Map([[T3, ran(t, [1, 0, 0])], [T1, ran(t, [0, 1, 0])], [T2, ran(t, [1, 1, 0])]]);
  assert.deepEqual(testsReaching(at(2), records, [T1, T2, T3]), { run: [T3, T2], left: [T1] });
  assert.deepEqual(testsReaching(at(7), records, [T1]), { run: [T1, T2], left: [] });
  assert.deepEqual(testsReaching(at(12), records, [T1, T3]), { run: [], left: [T3, T1] });
});

// ByLine / fail
test('should run nothing and leave nothing when no test ran the line and none is linked', t => {
  assert.deepEqual(testsReaching(at(2), new Map([[T1, ran(t, [0, 1, 0])]]), []), { run: [], left: [] });
});

// ByFile / happy
test('should pick each test that loaded the file when the source is TypeScript or JSX', t => {
  for (const ext of ['ts', 'tsx', 'jsx', 'mts', 'cts', 'TS']) {
    const file = `src/calc.${ext}`;
    const records = new Map([[T1, ran(t, [0, 0, 0], { file })], [T2, ran(t, null)]]);
    assert.deepEqual(testsReaching(at(2, file), records, [T1, T2]), { run: [T1], left: [T2] }, ext);
  }
});

// ByFile / fail
test('should fall back to the tests with a static import when no test has a record of the file', t => {
  const file = 'src/calc.ts', records = new Map([[T1, ran(t, null)], [T2, ran(t, null)], [T3, ran(t, null)]]);
  assert.deepEqual(testsReaching(at(2, file), records, [T1, T2], { strict: [T2] }), { run: [T2], left: [T1] });
  records.set(T3, ran(t, [0, 0, 0], { file }));
  assert.deepEqual(testsReaching(at(2, file), records, [T1, T2], { strict: [T2] }), { run: [T3], left: [T1, T2] });
});

// NoData / happy
test('should pick a test without coverage only when it is linked', t => {
  const records = new Map([[T1, silent(t)], [T2, silent(t)], [T3, ran(t, [1, 0, 0])]]);
  assert.deepEqual(testsReaching(at(2), records, [T1]), { run: [T1, T3], left: [] });
});

// NoData / edge
test('should pick a linked test when the coverage of the language of the file is partial', t => {
  const broken = d => writeFileSync(join(d, 'coverage-9-9-9.json'), '{');
  const records = new Map([[T1, ran(t, [0, 1, 0], { extra: broken })], [T2, ran(t, [0, 1, 0], { extra: d => python(d, { state: 'partial', files: {} }) })]]);
  assert.deepEqual(testsReaching(at(2), records, [T1, T2]), { run: [T1], left: [T2] }, 'a partial Python record says nothing about JavaScript');
});

// NoData / edge
test('should pick every linked test when the source is neither JavaScript nor Python', t => {
  const records = new Map([[T1, ran(t, [1, 1, 1])], [T2, silent(t)], [T3, ran(t, null)]]);
  assert.deepEqual(testsReaching(at(1, 'src/main.go', 'package main\n'), records, [T1, T3]), { run: [T1, T3], left: [] });
});

// Python / happy
test('should pick the Python tests that ran the line and keep a linked one when coverage.py is missing', t => {
  const py = doc => { const { tree, dir } = folders(t); python(dir, doc); return readCoverage(dir, tree); };
  const statements = [1, 2, 4, 6, 7];
  const records = new Map([['a.py', py({ state: 'ok', files: { [PY]: { statements, ran: [1, 2, 4, 6] } } })], ['b.py', py({ state: 'ok', files: { [PY]: { statements, ran: [1, 6, 7] } } })],
    ['c.py', py({ state: 'nocov' })], ['d.py', py({ state: 'nocov' })]]);
  assert.deepEqual(testsReaching(at(2, PY, PY_SRC), records, ['a.py', 'b.py', 'c.py']), { run: ['a.py', 'c.py'], left: ['b.py'] });
});

// ByLine / edge
test('should reach the same lines when V8 lists the inner functions before the script', t => {
  const functions = calc(1, 0, 1), rec = recordOf(t, [...functions].reverse());
  assert.deepEqual(linesOf(rec, CALC3), linesOf(recordOf(t, functions), CALC3));
  assert.equal(reached(rec, CALC3, 7), false);
});

// ByLine / edge
test('should give no empty part when one block starts where another one ends', t => {
  const rec = recordOf(t, [[range(0, 10, 1), range(2, 5, 1), range(5, 8, 1)]]);
  assert.deepEqual(rec.parts, [[0, 2], [2, 5], [5, 8], [8, 10]]);
});

// NoData / edge
test('should reach every line when Node lists the script but none of its functions', t => {
  assert.equal(reached(recordOf(t, []), 'x', 1), true);
});

// NoData / fail
test('should say partial when a range has an end or a count that is not a number', t => {
  for (const bad of [{ ...range(0, 5, 1), endOffset: -1 }, { ...range(0, 5, 1), count: 'x' }, { ...range(0, 5, 1), startOffset: 0.5 }]) {
    const { tree, dir } = folders(t);
    node(dir, script(pathToFileURL(join(tree, SRC)).href, [bad]));
    assert.equal(readCoverage(dir, tree).state, 'partial', JSON.stringify(bad));
  }
});

// ByFile / edge
test('should trust the lines of Python and of JavaScript that fits its text when it says if a record is by line', () => {
  const fit = { ends: new Set([3]), parts: [] };
  assert.deepEqual([['a.py', {}], ['a.mjs', fit, 'abc'], ['a.mjs', fit, 'abcd'], ['a.ts', fit, 'abc']].map(a => byLine(...a)), [true, true, false, false]);
});
