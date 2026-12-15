// Integration tests for stub/sitecustomize.py (ADR 0028 "Stubs for the blank-source run", DoD Blank): a python3 process with the stub folder first on
// PYTHONPATH and TQ_STUB_ROOT set gets a stub module for each non-test source inside the repo; tests, helpers and modules outside the repo load as they are.
// Skips with the reason when python3 is not installed.
//   node --test skills/test-quality/stub-py.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const STUB_DIR = fileURLToPath(new URL('./stub', import.meta.url));
const python = spawnSync('python3', ['--version'], { encoding: 'utf8' }).status === 0;
const skip = python ? false : 'python3 is not installed';
const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));
const tree = files => {
  const d = realpathSync(mkdtempSync(join(tmpdir(), 'tq-stubpy-')));
  dirs.push(d);
  for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(d, p)), { recursive: true }); writeFileSync(join(d, p), t); }
  return d;
};
const SCRIPT = [
  'import json, sys',
  'def code(f):',
  '    try:',
  '        f()',
  '        return "ran"',
  '    except Exception as e:',
  '        return getattr(e, "code", type(e).__name__)',
  'out = []',
  'import app',
  'from app import twice',
  'from pkg.core import inc',
  'from tests.helper import H',
  'import json as j2',
  'out.append(code(lambda: twice(1)))',
  'out.append(code(lambda: inc(1)))',
  'out.append(code(lambda: app.CONST == 3))',
  'out.append(code(lambda: bool(app.CONST)))',
  'out.append(code(lambda: str(app.CONST)))',
  'out.append(code(lambda: app.CONST + 1))',
  'out.append(code(lambda: getattr(app, "__x")()))',
  'def msg(f):',
  '    try:',
  '        f()',
  '    except Exception as e:',
  '        return "app.py" in str(e)',
  'out.append(msg(lambda: twice(1)))',
  'out.append(H)',
  'out.append(j2.dumps(1))',
  'print(json.dumps(out))',
].join('\n');
const FILES = { 'app.py': 'CONST = 3\ndef twice(x):\n    return 2 * x\n', 'pkg/__init__.py': '', 'pkg/core.py': 'def inc(x):\n    return x + 1\n', 'tests/__init__.py': '', 'tests/helper.py': 'H = 7\n', 'run.py': SCRIPT };
const run = (root, env) => spawnSync('python3', ['run.py'], { cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', ...env } });

describe('the python stub finder', { skip }, () => {
  // Blank / happy
  // it tests the stub mechanism itself: its own python process with the stub finder, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should give stubs that raise TQ_STUB for repo sources and real modules for tests and the standard library when TQ_STUB_ROOT is set', () => {
    const root = tree(FILES);
    const r = run(root, { PYTHONPATH: [STUB_DIR, root].join(delimiter), TQ_STUB_ROOT: root });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['TQ_STUB', 'TQ_STUB', 'TQ_STUB', 'TQ_STUB', 'TQ_STUB', 'TQ_STUB', 'TQ_STUB', true, 7, '1']);
  });

  // Blank / fail
  // it tests the stub mechanism itself: its own python process with the stub finder, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should load the real modules when TQ_STUB_ROOT is not set', () => {
    const root = tree(FILES);
    const env = { PYTHONPATH: [STUB_DIR, root].join(delimiter) };
    const r = spawnSync('python3', ['run.py'], { cwd: root, encoding: 'utf8', env: Object.fromEntries(Object.entries({ ...process.env, ...env }).filter(([k]) => k !== 'TQ_STUB_ROOT')) });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['ran', 'ran', 'ran', 'ran', 'ran', 'ran', 'AttributeError', null, 7, '1']);
  });

  // Blank / edge
  // it tests the stub mechanism itself: its own python process with the stub finder, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should load the builtin module when a repo file has the name of a builtin module', () => {
    const probe = 'import sys\nprint(next(m for m in sorted(sys.builtin_module_names) if m not in sys.modules))';
    const name = spawnSync('python3', ['-c', probe], { encoding: 'utf8', env: { ...process.env, PYTHONPATH: STUB_DIR } }).stdout.trim();
    const root = tree({ [`${name}.py`]: 'X = 1\n', 'run.py': `import json\nimport ${name}\nprint(json.dumps(getattr(${name}, "__file__", None)))\n` });
    const r = run(root, { PYTHONPATH: [STUB_DIR, root].join(delimiter), TQ_STUB_ROOT: root });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(JSON.parse(r.stdout), null, `${name} came from the repo file`);
  });

  // Blank / edge
  // it tests the stub mechanism itself: its own python process with the stub finder, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should stub a source when it sits in a helpers folder or has config in its name', () => {
    const script = 'import json\nfrom app_config import port\nfrom pkg.helpers.calc import inc\nout = []\nfor f in (lambda: port(), lambda: inc(1)):\n    try:\n        f()\n        out.append("ran")\n    except Exception as e:\n        out.append(getattr(e, "code", type(e).__name__))\nprint(json.dumps(out))\n';
    const root = tree({ 'app_config.py': 'def port():\n    return 80\n', 'pkg/__init__.py': '', 'pkg/helpers/__init__.py': '', 'pkg/helpers/calc.py': 'def inc(x):\n    return x + 1\n', 'run.py': script });
    const r = run(root, { PYTHONPATH: [STUB_DIR, root].join(delimiter), TQ_STUB_ROOT: root });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['TQ_STUB', 'TQ_STUB']);
  });

  // Blank / edge
  // it tests the stub mechanism itself: its own python process with the stub finder, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should stub only the listed files when TQ_STUB_FILES names some', () => {
    const root = tree(FILES);
    const r = run(root, { PYTHONPATH: [STUB_DIR, root].join(delimiter), TQ_STUB_ROOT: root, TQ_STUB_FILES: join(root, 'pkg', 'core.py') });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['ran', 'TQ_STUB', 'ran', 'ran', 'ran', 'ran', 'AttributeError', null, 7, '1']);
  });
});
