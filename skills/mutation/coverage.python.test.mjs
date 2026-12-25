// ADR 0042 Python: the hook pyhook/sitecustomize.py under a real python3, with a stub `coverage` package (CI has no coverage.py), and once with the real
// coverage.py when it can be imported (MUTATION_TEST_COVERAGE_PATH: a folder that holds it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { put } from './fixtures/repo.mjs';
import { realTemp } from './fixtures/coverage.mjs';
import { coverageRun, reached, readCoverage } from './coverage.mjs';

const CALC = 'def add(a, b):\n    r = a + b\n    return r\n\ndef sub(a, b):\n    r = a - b\n    return r\n';
const STATEMENTS = [1, 2, 3, 5, 6, 7];
const MAIN = 'from src.calc import add\nassert add(2, 1) == 3\nprint("done")\n';
// the parts of coverage.py that the hook uses: it says that add ran, sub did not, and names a file outside the root too
const STUB = `import os
class _Data:
    def __init__(self, files): self.files = files
    def measured_files(self): return self.files
class Coverage:
    def __init__(self, *args, **kwargs):
        self.running = False
        if kwargs and (kwargs["config_file"], kwargs["data_file"], kwargs["messages"]) != (False, None, False): raise RuntimeError("the settings of the project must not count")
    def start(self):
        self.running = True
        return "started"
    def _warn(self, text): print(text, file=__import__("sys").stderr)
    def stop(self):
        self._warn("No data was collected")
        if os.environ.get("STUB_FAILS") or not self.running: raise RuntimeError("stub")
        self.running = False
    def get_data(self):
        root = os.environ["STUB_ROOT"]
        return _Data([os.path.join(root, "src", "calc.py"), os.path.join(os.path.dirname(root), "outside.py")])
    def analysis2(self, path): return (path, ${JSON.stringify(STATEMENTS)}, [], [6, 7], "6-7")
`;
const MISSING = 'raise ImportError("No module named coverage", name="coverage")\n'; // what an import of a missing package gives, also where a real one is installed

/** a tree with a Python source, a folder for the documents and `lib` as the PYTHONPATH of the caller; run(file) starts python3 with the hook */
function project(t, { files = {}, lib = {}, root } = {}) {
  const dir = realTemp(t), tree = join(dir, 'tree'), libDir = join(dir, 'lib'), cover = join(dir, 'cover');
  for (const d of [tree, libDir, cover]) mkdirSync(d);
  put(tree, { 'src/__init__.py': '', 'src/calc.py': CALC, 'main.py': MAIN, ...files });
  put(libDir, lib);
  put(dir, { 'outside.py': 'x = 1\n' });
  const run = (file = 'main.py', { path = libDir, env = {} } = {}) => {
    const entries = coverageRun(cover, root?.(dir, tree) ?? tree, [`PYTHONPATH=${[path, tree].join(delimiter)}`]).map(e => [e.slice(0, e.indexOf('=')), e.slice(e.indexOf('=') + 1)]);
    const r = spawnSync('python3', [join(tree, file)], { cwd: tree, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: dir, PYTHONDONTWRITEBYTECODE: '1', STUB_ROOT: tree, ...Object.fromEntries(entries), ...env } });
    assert.equal(r.status, 0, r.stderr);
    return r;
  };
  return { dir, tree, cover, libDir, run, read: () => readCoverage(cover, tree) };
}
const lines = got => STATEMENTS.filter(n => reached(got.files.get('src/calc.py'), CALC, n));
const states = got => [got.state, got.js, got.py];

// Python / happy
test('should record the statements that ran when a Python test starts with the hook', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB } });
  assert.equal(p.run().stdout, 'done\n');
  const got = p.read();
  assert.deepEqual(states(got), ['ok', 'ok', 'ok']);
  assert.deepEqual([...got.files.keys()], ['src/calc.py'], 'a file outside the tree is left out');
  assert.deepEqual(lines(got), [1, 2, 3, 5]);
});

// Python / fail
test('should say nocov and let the test pass when coverage.py is missing', t => {
  const p = project(t, { lib: { 'coverage.py': MISSING } });
  assert.deepEqual([p.run().stdout, p.run().stderr], ['done\n', '']);
  const got = p.read();
  assert.deepEqual(states(got), ['nocov', 'ok', 'nocov']);
  assert.equal(got.files.size, 0);
});

// Python / edge
test('should say partial when the test starts a coverage of its own', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB }, files: { 'own.py': `import coverage\nc = coverage.Coverage()\nassert c.start() == "started"\n${MAIN}c.stop()\n` } });
  p.run('own.py');
  assert.deepEqual(states(p.read()), ['partial', 'ok', 'partial']);
});

// Python / edge
test('should say partial and let the test pass when coverage.py fails at the end', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB } });
  assert.equal(p.run('main.py', { env: { STUB_FAILS: '1' } }).stdout, 'done\n');
  assert.deepEqual(states(p.read()), ['partial', 'ok', 'partial']);
});

// Python / edge
test('should write one document for each process when the test starts another Python', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB }, files: { 'two.py': 'import os, subprocess, sys\nsubprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "main.py")], check=True)\n' } });
  p.run('two.py');
  assert.equal(readdirSync(p.cover).filter(f => /^py-.*\.json$/.test(f)).length, 2);
  assert.deepEqual(lines(p.read()), [1, 2, 3, 5]);
});

// Python / edge
test('should still load the sitecustomize of the project when the hook hides it', t => {
  const own = 'import os\nos.environ["OWN_SITE"] = "loaded"\n';
  const p = project(t, { lib: { 'coverage/__init__.py': STUB, 'sitecustomize.py': own }, files: { 'site_test.py': 'import os\nprint(os.environ.get("OWN_SITE"))\n' } });
  assert.equal(p.run('site_test.py').stdout, 'loaded\n');
  assert.equal(p.read().py, 'ok');
});

// Python / edge
test('should record the files when the tree is given through a symlink', t => {
  // cwd: linked
  const p = project(t, { lib: { 'coverage/__init__.py': STUB }, root: (dir, tree) => { const link = join(dir, 'link'); symlinkSync(tree, link); return link; } });
  p.run();
  assert.deepEqual(lines(p.read()), [1, 2, 3, 5]);
});

// Python / edge
test('should write nothing when the hook is on the path but no folder is asked for', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB } });
  assert.equal(p.run('main.py', { env: { MUTATION_COVER_DIR: '' } }).stdout, 'done\n');
  assert.deepEqual(readdirSync(p.cover), []);
  assert.deepEqual(readdirSync(p.tree).sort(), ['main.py', 'src']);
});

// Python / fail
test('should leave the program its own modules when the project has a file with the name of one that the hook needs', t => {
  // the hook must run none of them early, and must not leave its own one in their place
  const say = name => `print("own ${name}")\n`;
  for (const [name, text] of [['coverage', `${say('coverage')}import sys\nsys.exit(7)\n`], ['uuid', say('uuid')], ['glob', say('glob')]]) {
    const real = `import ${name === 'glob' ? 'glob, ' : ''}os\n${STUB}`; // a coverage package that imports glob, as the real one does
    const p = project(t, { lib: { 'coverage/__init__.py': real }, files: { [`${name}.py`]: text, 'empty.py': 'print("ran")\n', 'uses.py': `try:\n    import ${name}\nexcept SystemExit:\n    pass\n` } });
    const path = `${p.tree}${delimiter}${p.libDir}`; // the project comes first, as in the gate
    assert.deepEqual([p.run('empty.py', { path }).stdout, p.run('uses.py', { path }).stdout], ['ran\n', `own ${name}\n`], name);
    assert.equal(p.read().py, 'nocov', name);
  }
});

// Python / edge
test('should leave a script the module that lies beside it when the hook needs one with the same name', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': `import glob\n${STUB}` }, files: { 'tools/glob.py': 'mine = "own glob"\n', 'tools/x.py': 'import glob\nprint(glob.mine)\n' } });
  assert.equal(p.run('tools/x.py').stdout, 'own glob\n');
});

// Python / edge
test('should write nothing to stderr when coverage.py warns', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB } });
  assert.equal(p.run().stderr, '');
});

// Python / edge
test('should ignore a document when it gives a record to a file that is not Python or lines that are not numbers', t => {
  const p = project(t);
  for (const files of [{ 'src/calc.mjs': { statements: [1], ran: [1] } }, { 'src/calc.py': { statements: ['1'], ran: [] } }, { 'src/calc.py': { statements: [1] } }]) {
    writeFileSync(join(p.cover, 'py-1.json'), JSON.stringify({ state: 'ok', files }));
    assert.deepEqual([p.read().py, p.read().files.size], ['partial', 0], JSON.stringify(files));
  }
});

const REAL = process.env.MUTATION_TEST_COVERAGE_PATH ?? '';
const importable = () => spawnSync('python3', ['-c', 'import coverage; coverage.Coverage'], { env: { PATH: process.env.PATH, PYTHONPATH: REAL } }).status === 0;
// CI has no coverage.py; the stub tests above run everywhere
// allow: Skip A8
// Python / happy
test('should give the same record when the real coverage.py measures the test', { skip: importable() ? false : 'coverage.py is not importable: set MUTATION_TEST_COVERAGE_PATH to a folder that holds it' }, t => {
  const p = project(t);
  writeFileSync(join(p.tree, 'both.py'), `${MAIN}import subprocess, sys\nsubprocess.run([sys.executable, "main.py"], check=True)\n`);
  p.run('both.py', { path: REAL || p.libDir });
  const got = p.read();
  assert.deepEqual(states(got), ['ok', 'ok', 'ok']);
  assert.deepEqual(lines(got), [1, 2, 3, 5]);
  assert.equal(got.files.has('src/calc.py') && got.files.has('main.py'), true);
  writeFileSync(join(p.libDir, 'away.py'), 'print(1)\n');
  assert.equal(p.run('../lib/away.py', { path: REAL || p.libDir }).stderr, '', 'no warning when no file of the project ran');
});

// Python / edge
test('should leave the program the core of coverage.py that the caller chose when the hook used another one', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB }, files: { 'core.py': 'import os\nprint(os.environ.get("COVERAGE_CORE"))\n' } });
  assert.deepEqual([p.run('core.py').stdout, p.run('core.py', { env: { COVERAGE_CORE: 'pytrace' } }).stdout], ['None\n', 'pytrace\n']);
});

// Python / fail
test('should record the lines and say nothing when the machine has no sitecustomize of its own', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB, 'sitecustomize.py': 'raise ImportError("none", name="sitecustomize")\n' } }); // what Python says when there is none
  const r = p.run();
  assert.deepEqual([r.stdout, r.stderr, lines(p.read())], ['done\n', '', [1, 2, 3, 5]]);
});

// Python / fail
test('should let Python tell its error when the sitecustomize of the project cannot import a module', t => {
  const p = project(t, { lib: { 'coverage/__init__.py': STUB, 'sitecustomize.py': 'import no_such_module\n' } });
  assert.match(p.run().stderr, /no_such_module/);
});
