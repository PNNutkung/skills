// Unit tests for blank.mjs (ADR 0028 Interface, DoD Blank and E2eSkip): the e2e check, the per-test reporter each runner gets, the stub environment and the
// findings from per-test results. The runs with a real runner are in blank.int.test.mjs.
//   node --test skills/test-quality/blank.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { blankFindings, blankRun, dropTemp, isE2e, reporterFor, runShell, stubEnv, STUB_DIR, LOADER_URL, tempDir } from './blank.mjs';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { makeRepo } from './fixtures/gitrepo.mjs';
import { parseTests } from './parse.mjs';

const js = text => parseTests(text, 'js');

describe('e2e files', () => {
  // E2eSkip / happy
  it('should call a file e2e when a test takes a page, request, browser or context fixture or uses cy', () => {
    for (const src of ["test('a', async ({ page }) => { await page.goto('/'); });", "test('a', async ({ request }) => {});", "it('a', () => { cy.visit('/'); });",
      "test('a', async ({ browser }) => {});", "test('a', async ({ context }) => {});"]) assert.equal(isE2e(js(src)), true, src);
    assert.equal(isE2e(parseTests('def test_a(page):\n    page.goto("/")\n', 'py')), true);
  });

  // E2eSkip / fail
  it('should not call a file e2e when its tests take no browser or app fixture', () => {
    assert.equal(isE2e(js("import { f } from '../src/f.mjs';\ntest('a', () => { assert.equal(f(), 1); });")), false);
    assert.equal(isE2e(parseTests('def test_a(tmp_path):\n    assert 1\n', 'py')), false);
  });

  // E2eSkip / fail
  it('should not call a pytest file e2e when a test takes the built-in request fixture', () => {
    assert.equal(isE2e(parseTests('from app.m import f\ndef test_should_x_when_y(request):\n    assert f(request.node.name) == 2\n', 'py')), false);
    assert.equal(isE2e(parseTests('def test_should_x_when_y(context):\n    context.new_page()\n', 'py')), true);
  });

  // E2eSkip / edge
  it('should skip the run and start nothing when the file is e2e', async () => {
    const r = await blankRun({ repo: '/nonexistent', file: 'e2e/a.spec.ts', lang: 'ts', testCmd: 'false {file}', text: "test('a', async ({ page }) => { await page.goto('/'); });" });
    assert.deepEqual(r, { skipped: 'e2e' });
  });
});

describe('jest and vitest runs', () => {
  // Blank / edge
  it('should skip the run with the reason when no stub config can be made for jest', async () => {
    const r = makeRepo({ 'jest.config.ts': 'export default {};\n', 'test/a.test.js': "test('a', () => {});\n" });
    try {
      const out = await blankRun({ repo: r.dir, file: 'test/a.test.js', lang: 'js', testCmd: 'npx jest {file}' });
      assert.equal(out.skipped, 'runner');
      assert.match(out.reason, /jest\.config\.ts is TypeScript/);
    } finally { r.cleanup(); }
  });

  // Blank / happy
  it('should run the command with the generated config and no Node loader when the command runs vitest', async () => {
    const r = makeRepo({ 'src/a.js': 'export const f = () => 1;\n', 'test/a.test.js': "import { f } from '../src/a.js';\ntest('a', () => { expect(f()).toBe(1); });\n" });
    const log = join(r.dir, '..', `${r.dir.split('/').pop()}.log`);
    try {
      const out = await blankRun({ repo: r.dir, file: 'test/a.test.js', lang: 'js', testCmd: `echo "$NODE_OPTIONS" vitest {file} > ${log}`, env: { PATH: process.env.PATH, NODE_OPTIONS: '' } });
      assert.equal(out.skipped, undefined);
      assert.deepEqual(out.findings, []);
      const line = readFileSync(log, 'utf8');
      assert.match(line, /^ vitest test\/a\.test\.js --config \S+vitest\.tq\.config\.mjs/);
      assert.equal(r.git('status', '--porcelain'), '');
    } finally { r.cleanup(); rmSync(log, { force: true }); }
  });
});

describe('the per-test reporter of a runner', () => {
  // Blank / happy
  it('should add a junit or json report to node --test, vitest, jest and pytest commands when the runner supports one', () => {
    assert.deepEqual(reporterFor('node --test {file}', '/t/r.xml'), { cmd: 'node --test --test-reporter=junit --test-reporter-destination=/t/r.xml {file}', format: 'junit' });
    assert.deepEqual(reporterFor('npx vitest run {file}', '/t/r.xml'), { cmd: 'npx vitest run {file} --reporter=junit --outputFile=/t/r.xml', format: 'junit' });
    assert.deepEqual(reporterFor('npx jest {file}', '/t/r.json'), { cmd: 'npx jest {file} --json --outputFile=/t/r.json', format: 'jest-json' });
    assert.deepEqual(reporterFor('python3 -m pytest -q {file}', '/t/r.xml'), { cmd: 'python3 -m pytest -q {file} --junitxml=/t/r.xml -p no:cacheprovider', format: 'junit' });
  });

  // Blank / edge
  it('should quote the report path when it holds a space or a dollar sign', () => {
    assert.equal(reporterFor('node --test {file}', '/t/a$1.xml').cmd, "node --test --test-reporter=junit '--test-reporter-destination=/t/a$1.xml' {file}");
    assert.equal(reporterFor('node --test {file}', '/t m/r.xml').cmd, "node --test --test-reporter=junit '--test-reporter-destination=/t m/r.xml' {file}");
  });

  // Blank / fail
  it('should give no report when the runner is unknown', () => {
    assert.deepEqual(reporterFor('make test FILE={file}', '/t/r.xml'), { cmd: 'make test FILE={file}', format: null });
    assert.deepEqual(reporterFor('node {file}', '/t/r.xml'), { cmd: 'node {file}', format: null });
  });
});

describe('the stub environment', () => {
  // Blank / happy
  it('should add the stub loader to NODE_OPTIONS and set the root when the file is JS', () => {
    const env = stubEnv({ lang: 'mjs', root: '/r', env: { NODE_OPTIONS: '--max-old-space-size=99', PATH: '/bin' } });
    assert.deepEqual(env, { NODE_OPTIONS: `--max-old-space-size=99 --import=${LOADER_URL}`, PATH: '/bin', TQ_STUB_ROOT: '/r' });
  });

  // Blank / edge
  it('should put the stub folder first on PYTHONPATH and stop bytecode writes when the file is Python', () => {
    const env = stubEnv({ lang: 'py', root: '/r', env: { PYTHONPATH: '/x' } });
    assert.deepEqual(env, { PYTHONPATH: `${STUB_DIR}${delimiter}/x`, PYTHONDONTWRITEBYTECODE: '1', TQ_STUB_ROOT: '/r' });
    assert.equal(stubEnv({ lang: 'py', root: '/r', env: {} }).PYTHONPATH, STUB_DIR);
    assert.equal(stubEnv({ lang: 'js', root: '/r', env: {} }).NODE_OPTIONS, `--import=${LOADER_URL}`);
  });

  // Blank / edge
  it('should drop NODE_TEST_CONTEXT when the check itself runs inside node --test', () => {
    assert.equal('NODE_TEST_CONTEXT' in stubEnv({ lang: 'js', root: '/r', env: { NODE_TEST_CONTEXT: 'child-v8' } }), false);
    assert.equal('NODE_TEST_CONTEXT' in stubEnv({ lang: 'py', root: '/r', env: { NODE_TEST_CONTEXT: 'child-v8' } }), false);
  });
});

describe('a shell run', () => {
  // Blank / edge
  it('should stop the whole process group and give no exit code when the run passes its timeout', async () => {
    const r = await runShell('sleep 4 & sleep 4; wait', { cwd: '/', env: process.env, timeout: 1 });
    assert.deepEqual(r, { exit: null });
  });

  // Blank / edge (review F1 of ADR 0043): sh ends at the SIGTERM, its child ignores it and lives until the SIGKILL
  it('should end only when no process of the group is left when a child ignores the soft kill', async t => {
    const dir = mkdtempSync(join(tmpdir(), 'tq-group-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const child = "process.on('SIGTERM', () => {}); require('fs').writeFileSync('pid', String(process.pid)); setTimeout(() => {}, 9000)";
    const r = await runShell(`"${process.execPath}" -e "${child}" & wait`, { cwd: dir, env: process.env, timeout: 1.5, grace: 300 });
    assert.deepEqual(r, { exit: null });
    const pid = Number(readFileSync(join(dir, 'pid'), 'utf8'));
    const { stdout } = spawnSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' });
    assert.match(stdout.trim(), /^(Z.*)?$/, 'gone, or dead and not collected yet by a container init');
  });

  // Blank / happy
  it('should give the exit code when the command ends in time', async () => {
    assert.deepEqual(await runShell('exit 3', { cwd: '/', env: process.env, timeout: 30 }), { exit: 3 });
  });

  // Blank / edge
  it('should end quietly when the group is gone by the time the hard kill comes', { timeout: 5000 }, async () => {
    const errors = [];
    const onError = e => errors.push(e);
    // wait for the hard kill itself, not a guess at its time: the SIGKILL call resolves this once its timer callback (and any error it throws) is done
    const realKill = process.kill;
    let hardKill;
    const hardKilled = new Promise(r => { hardKill = r; });
    process.kill = function (pid, sig) {
      if (sig !== 'SIGKILL') return realKill.call(process, pid, sig);
      try { return realKill.call(process, pid, sig); } finally { setImmediate(hardKill); }
    };
    process.on('uncaughtException', onError);
    try {
      assert.deepEqual(await runShell('exec sleep 4', { cwd: '/', env: process.env, timeout: 0.1, grace: 50 }), { exit: null });
      // the hard-kill timer is unref'd: hold the event loop open until it has fired (the test timeout is the upper limit)
      const hold = setInterval(() => {}, 1000);
      try { await hardKilled; } finally { clearInterval(hold); }
    } finally { process.kill = realKill; process.off('uncaughtException', onError); }
    assert.deepEqual(errors, []);
  });
});

describe('a signal to the process while a run is live', () => {
  const BLANK = new URL('./blank.mjs', import.meta.url).href;
  // a child node process that makes a temp folder, starts a long run in its own group and prints both; the test then sends it the signal
  const start = () => {
    const code = `import { runShell, tempDir } from ${JSON.stringify(BLANK)};\nconst dir = tempDir('tq-sig-');\nrunShell('sleep 30 & echo $$ > ' + dir + '/pgid; wait', { cwd: dir, env: process.env, timeout: 60 });\nconsole.log(dir);\n`;
    const p = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    p.stdout.on('data', d => { out += d; });
    const exited = new Promise(r => p.on('exit', (c, sig) => r(sig)));
    return { p, exited, dir: async () => { while (!out.includes('\n')) await new Promise(r => setTimeout(r, 20)); return out.trim(); } };
  };
  const pgidIn = async dir => { for (;;) { try { const t = readFileSync(join(dir, 'pgid'), 'utf8').trim(); if (t) return Number(t); } catch { /* not yet */ } await new Promise(r => setTimeout(r, 20)); } };
  // a process of the group that is not a zombie (a container's pid 1 may never reap the killed ones)
  const alive = pgid => execFileSync('ps', ['-A', '-o', 'pgid=,stat='], { encoding: 'utf8' }).split('\n').some(l => { const [g, st] = l.trim().split(/\s+/); return Number(g) === pgid && !st.startsWith('Z'); });

  for (const sig of ['SIGTERM', 'SIGINT']) {
    // Blank / fail
    it(`should kill the run's process group, remove the temp folder and end by ${sig} when the process gets ${sig}`, async () => {
      const c = start();
      const dir = await c.dir();
      const pgid = await pgidIn(dir);
      c.p.kill(sig);
      const got = await c.exited;
      // poll until the group is gone, at most 5 s: the kill reaches every process of the group a little after the parent ends
      const until = Date.now() + 5000;
      while (alive(pgid) && Date.now() < until) await new Promise(r => setTimeout(r, 20));
      const left = alive(pgid);
      if (left) process.kill(-pgid, 'SIGKILL');
      assert.deepEqual([got, left, existsSync(dir)], [sig, false, false]);
    });
  }

  // Blank / edge
  it('should leave no signal handler behind when the runs and temp folders are done', async () => {
    const before = process.listenerCount('SIGTERM');
    const dir = tempDir('tq-sig-');
    await runShell('exit 0', { cwd: dir, env: process.env, timeout: 30 });
    dropTemp(dir);
    assert.deepEqual([process.listenerCount('SIGTERM'), existsSync(dir)], [before, false]);
  });

  // Blank / edge
  it('should remove the temp folder and raise the signal again when the run group is already gone and no other handler is left', async () => {
    const dir = tempDir('tq-sig-');
    const run = runShell('exit 0', { cwd: dir, env: process.env, timeout: 30 });
    const raised = [], kill = process.kill;
    process.kill = (pid, sig) => {
      raised.push([pid < 0 ? 'group' : pid, sig]);
      if (pid < 0) throw Object.assign(new Error('kill ESRCH'), { code: 'ESRCH' });
      return true;
    };
    try { process.emit('SIGHUP', 'SIGHUP'); } finally { process.kill = kill; }
    assert.deepEqual([raised, existsSync(dir), process.listenerCount('SIGHUP'), await run], [[['group', 'SIGKILL'], [process.pid, 'SIGHUP']], false, 0, { exit: 0 }]);
  });

  // Blank / edge
  it('should keep the signal handler while another temp folder is live when one temp folder is dropped', () => {
    const before = process.listenerCount('SIGTERM');
    const a = tempDir('tq-sig-'), b = tempDir('tq-sig-');
    dropTemp(a);
    const mid = process.listenerCount('SIGTERM');
    dropTemp(b);
    assert.deepEqual([mid, process.listenerCount('SIGTERM'), existsSync(a), existsSync(b)], [before + 1, before, false, false]);
  });
});

describe('findings from per-test results', () => {
  const parsed = js(["test('should a when b', () => { assert.equal(1, 1); });", '', "test('should c when d', () => { assert.ok(f()); });", "test('should e when f', () => {});"].join('\n'));
  const results = [{ name: 'should a when b', status: 'passed' }, { name: 'should c when d', status: 'failed' }, { name: 'should e when f', status: 'skipped' }, { name: 'gone', status: 'passed' }];

  // Blank / happy
  it('should give one Blank finding per test that still passes when the stubs are in', () => {
    const f = blankFindings({ file: 't/a.test.js', parsed, results, changed: null });
    assert.deepEqual(f.map(x => [x.check, x.file, x.line]), [['Blank', 't/a.test.js', 1], ['Blank', 't/a.test.js', 1]]);
    assert.match(f[0].message, /should a when b.*still passes/);
    assert.match(f[0].fix, /code under test/);
  });

  // Scope / fail
  it('should leave out a passing test when its lines did not change', () => {
    assert.deepEqual(blankFindings({ file: 't/a.test.js', parsed, results, changed: new Set([3]) }), []);
    assert.deepEqual(blankFindings({ file: 't/a.test.js', parsed, results, changed: new Set([2]) }), []);
    assert.equal(blankFindings({ file: 't/a.test.js', parsed, results, changed: new Set([1]) }).length, 1);
  });

  // Allow / happy
  it('should leave out a passing test when an allow tag with a valid id sits above it, and keep it when the id is not valid', () => {
    const tagged = js(['// why: it tests the stub itself', '// allow: Blank Blank', "test('should a when b', () => { assert.equal(1, 1); });", '// allow: Blank Nope', "test('should c when d', () => {});"].join('\n'));
    const res = [{ name: 'should a when b', status: 'passed' }, { name: 'should c when d', status: 'passed' }];
    assert.deepEqual(blankFindings({ file: 't/a.test.js', parsed: tagged, results: res, changed: null, allow: new Set(['Blank']) }).map(x => x.line), [5]);
    assert.deepEqual(blankFindings({ file: 't/a.test.js', parsed: tagged, results: res, changed: null }).map(x => x.line), [3, 5]);
  });

  // Blank / edge
  it('should match a parametrized pytest case to its test when the report adds the parameters', () => {
    const py = parseTests('import pytest\n\n@pytest.mark.parametrize("x", [1, 2])\ndef test_should_a_when_b(x):\n    assert x\n', 'py');
    const f = blankFindings({ file: 'tests/test_a.py', parsed: py, results: [{ name: 'test_should_a_when_b[1]', status: 'passed' }], changed: new Set([5]) });
    assert.deepEqual(f.map(x => x.line), [4]);
  });
});
