// ADR 0046: mutate.mjs in the real sandbox: each test file that writes coverage gives a record, and the sandbox still keeps tested code away from everything else.
// Skipped, with the reason, when sandbox-run.mjs --check finds no sandbox on this host.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ADD, DIRECT, IDLE, LOOSE, PIN, SUB, argvOf, covRepo, commit, envWith, verdictsOf } from './fixtures/select.mjs';
import { main } from './mutate.mjs';

const SANDBOX = join(import.meta.dirname, 'sandbox-run.mjs'), NODE_ROOT = dirname(dirname(realpathSync(process.execPath)));
const BOX = ['--runner', SANDBOX, '--ro', NODE_ROOT, '--timeout', '60'];
// the sandbox refuses to start with these set, and a review that is active on this host must not get lines from this test
const REFUSED = /^(LD_|DYLD_|NODE_OPTIONS$|NODE_PATH$|NODE_EXTRA_CA_CERTS$|BASH_ENV$|ENV$|PERL5OPT$|RUBYOPT$|PYTHONSTARTUP$|PYTHONHOME$)/;
const env = Object.fromEntries(Object.entries(envWith({ ZT_MARKER_DIR: join(import.meta.dirname, 'no-such-marker') })).filter(([k]) => !REFUSED.test(k)));
const AWAY = join(import.meta.dirname, '..', 'mutation'); // not the folder of the marker: the sandbox refuses that one
const inBox = (...cmd) => spawnSync(process.execPath, [SANDBOX, '--ro', NODE_ROOT, '--', ...cmd], { cwd: AWAY, env, encoding: 'utf8' }).status === 0;
const box = spawnSync(process.execPath, [SANDBOX, '--check'], { env }).status === 0;
const skip = !box && 'no sandbox on this host';
const noPython = skip || (!inBox('python3', '-c', 'pass') && 'python3 does not start in the sandbox');
const REAL = process.env.MUTATION_TEST_COVERAGE_PATH ?? '';
const importable = () => spawnSync('python3', ['-c', 'import coverage; coverage.Coverage'], { env: { PATH: process.env.PATH, PYTHONPATH: REAL } }).status === 0;
const noCoveragePy = noPython || (!importable() && 'coverage.py is not importable: set MUTATION_TEST_COVERAGE_PATH to a folder that holds it');

const start = "import assert from 'node:assert/strict';\n";
const PINS = `${start}import { add } from '../src/calc.mjs';\nassert.equal(add(2, 1), 3);\n`;
const LOOSE_TEST = `${start}import { execFileSync } from 'node:child_process';
const out = execFileSync('/usr/bin/env', ['-i', process.execPath, new URL('../src/cli.mjs', import.meta.url).pathname, 'sub', '2', '1'], { encoding: 'utf8' });
assert.equal(out, '1');
`;
const IDLE_TEST = `${start}assert.equal(process.argv.length, 2);\n`;
async function run(fx, lines, tests, more = [], runner = BOX) {
  const r = await main(argvOf(fx, lines, tests, more, runner), { env });
  assert.equal(r.code, 0, r.stderr);
  return { ...r, out: JSON.parse(r.stdout) };
}
const leftOver = fx => readdirSync(fx.scratch).filter(n => !n.startsWith('mut-'));

// allow: Skip A8
// BoxRecord / happy
test('should record each Node test file and find the same mutants as with no sandbox when the runner is the sandbox', { skip }, async t => {
  const fx = covRepo(t, { [PIN]: PINS, [LOOSE]: LOOSE_TEST, [IDLE]: IDLE_TEST }), tests = [PIN, LOOSE, IDLE];
  const boxed = await run(fx, [ADD, SUB], tests);
  assert.notEqual(boxed.out.backend, 'none');
  assert.deepEqual([boxed.out.coverage, boxed.out.noCoverage], [{ line: 3, file: 0, none: 0, nocov: 0, partial: 0 }, undefined]);
  assert.deepEqual(verdictsOf(boxed), [[ADD, 'killed', PIN], [SUB, 'killed', LOOSE]]);
  assert.deepEqual(verdictsOf(await run(fx, [ADD, SUB], tests, [], DIRECT)), verdictsOf(boxed));
  assert.deepEqual(leftOver(fx), [], 'no folder of the coverage is left');
});

// allow: Skip A8
// BoxRecord / fail
test('should follow no link and let nothing out when tested code in the sandbox plants one in the coverage folder', { skip }, async t => {
  const fx = covRepo(t, {}), outside = join(fx.dir, 'outside.json');
  // the outside document says that the test ran each line; the test itself never loads the source
  commit(fx.repo, { [IDLE]: `${start}import { symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = process.env.NODE_V8_COVERAGE;
if (dir) {
  symlinkSync(${JSON.stringify(outside)}, join(dir, 'coverage-9-9-0.json'));
  for (const out of [join(dir, '..', 'evil'), ${JSON.stringify(outside)}]) try { writeFileSync(out, 'evil'); } catch { /* refused */ }
}
` });
  const text = readFileSync(join(fx.repo, 'src/calc.mjs'), 'utf8');
  const doc = JSON.stringify({ result: [{ url: pathToFileURL(join(fx.scratch, 'src/calc.mjs')).href, functions: [{ ranges: [{ startOffset: 0, endOffset: text.length, count: 1 }] }] }] });
  writeFileSync(outside, doc);
  const r = await run(fx, ADD, [IDLE]);
  assert.deepEqual(r.out.mutants.map(m => [m.result, m.reason]), [['survived', 'no test file ran this line']], 'the document outside did not count');
  assert.deepEqual([r.out.coverage.line, r.out.coverage.partial], [1, 0]);
  assert.equal(readFileSync(outside, 'utf8'), doc);
  assert.equal(existsSync(join(fx.scratch, 'evil')), false);
  assert.deepEqual(leftOver(fx), []);
});

// ---------------------------------------------------------------- Python
const PY_CALC = 'def add(a, b):\n    r = a + b\n    return r\n\ndef sub(a, b):\n    r = a - b\n    return r\n', PY_TEST = 'tests/test_calc.py';
const PY_START = 'import os, sys\nsys.path.insert(0, os.getcwd())\n';
// the parts of coverage.py that the hook of the mutation skill uses: it says that add ran and sub did not
const PY_STUB = `import os
class _Data:
    def measured_files(self): return [os.path.join(os.environ["MUTATION_COVER_ROOT"], "src", "calc.py")]
class Coverage:
    def __init__(self, *args, **kwargs): pass
    def start(self): pass
    def stop(self): pass
    def get_data(self): return _Data()
    def analysis2(self, path): return (path, [1, 2, 3, 5, 6, 7], [], [6, 7], "6-7")
`;
/** mutate.mjs over both functions of a Python source. lib: a folder with a coverage package, or none */
async function python(t, lib) {
  const fx = covRepo(t, {});
  commit(fx.repo, { 'src/__init__.py': '', 'src/calc.py': PY_CALC, [PY_TEST]: `${PY_START}from src.calc import add\nassert add(2, 1) == 3\n` });
  const folder = lib?.(fx);
  return run(fx, ADD, [PY_TEST], ['--files', 'src/calc.py:2-2,src/calc.py:6-6', '--cmd', 'python3 {file}', ...(folder ? ['--ro', folder, '--env', `PYTHONPATH=${[folder].join(delimiter)}`] : [])]);
}
const stubLib = text => fx => { const dir = join(fx.dir, 'lib'); mkdirSync(join(dir, 'coverage'), { recursive: true }); writeFileSync(join(dir, 'coverage/__init__.py'), text); return dir; };
const byLine = r => Object.fromEntries(r.out.mutants.map(m => [m.line, m.result]));

// allow: Skip A8
// BoxRecord / happy
test('should record the lines of a Python test when the sandbox can read a coverage package', { skip: noPython }, async t => {
  const r = await python(t, stubLib(PY_STUB));
  assert.deepEqual([r.out.coverage, r.out.noCoverage], [{ line: 1, file: 0, none: 0, nocov: 0, partial: 0 }, undefined]);
  assert.deepEqual(byLine(r), { 2: 'killed', 6: 'survived' });
  assert.deepEqual(r.out.mutants.map(m => [m.line, m.reason === 'no test file ran this line']).filter(([line]) => line === 6).every(([, none]) => none), true);
});

// allow: Skip A8
// BoxRecord / edge
test('should say that coverage.py is missing and still decide when a Python test runs in the sandbox without it', { skip: noPython }, async t => {
  const r = await python(t, stubLib('raise ImportError("No module named coverage", name="coverage")\n'));
  assert.deepEqual([r.out.coverage.nocov, r.out.coverage.none, r.out.noCoverage], [1, 0, [PY_TEST]], 'the hook itself was readable');
  assert.deepEqual(byLine(r), { 2: 'killed', 6: 'survived' });
});

// allow: Skip A8
// BoxRecord / edge
test('should record the lines of a Python test when the real coverage.py runs in the sandbox', { skip: noCoveragePy }, async t => {
  const r = await python(t, REAL ? () => realpathSync(REAL) : undefined);
  assert.equal(r.out.coverage.line, 1, JSON.stringify(r.out.coverage));
  assert.deepEqual(byLine(r), { 2: 'killed', 6: 'survived' });
});
