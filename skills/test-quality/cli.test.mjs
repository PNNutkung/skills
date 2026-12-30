// Unit tests for cli.mjs (ADR 0028 Interface, DoD Fail, Scope, Allow): the flags and their usage errors, the ADRs whose touches cover a change, the
// constants of the imported source modules, and main() in this process on small temp repos (static and branch stages; the runs are in cli.e2e.test.mjs).
//   node --test skills/test-quality/cli.test.mjs
// cwd: linked
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { adrsFor, globRe, killTargets, main, parseArgs, reachesWith, sourceConstsOf, UsageError } from './cli.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseTests } from './parse.mjs';
import { loadMutation } from './kill.mjs';
import { makeRepo } from './fixtures/gitrepo.mjs';

const repos = [];
after(() => repos.forEach(r => r.cleanup()));
const repo = files => { const r = makeRepo(files); repos.push(r); return r; };
const base = ['check', '--base', 'main'];

describe('the flags', () => {
  // Fail / happy
  it('should read every flag when the command line is complete', () => {
    const o = parseArgs([...base, '--repo', 'r', '--test-cmd', 'node --test {file}', '--cover-cmd', 'c {out}', '--stage', 'static,blank', '--mutation', 'm.json', '--branch-min', '80', '--adr', 'a.md', '--adr', 'b.md']);
    assert.deepEqual(o, { repo: 'r', base: 'main', testCmd: 'node --test {file}', coverCmd: 'c {out}', stages: new Set(['static', 'blank']), mutation: 'm.json', branchMin: 80, adr: ['a.md', 'b.md'] });
  });

  // Fail / edge
  it('should run static, branch, condition and blank by default and add kill when a mutation file is given', () => {
    const cmds = ['--test-cmd', 'node --test {file}', '--cover-cmd', 'c {out}'];
    assert.deepEqual([...parseArgs([...base, ...cmds]).stages], ['static', 'branch', 'condition', 'blank']);
    assert.deepEqual([...parseArgs([...base, ...cmds, '--mutation', 'm.json']).stages], ['static', 'branch', 'condition', 'blank', 'kill']);
    assert.deepEqual(parseArgs([...base, '--stage', 'static']), { repo: '.', base: 'main', stages: new Set(['static']), branchMin: 100, adr: [] });
    assert.deepEqual([0, 100].map(n => parseArgs([...base, '--stage', 'static', '--branch-min', String(n)]).branchMin), [0, 100]);
  });

  // Fail / fail
  it('should throw a usage error naming the flag when a flag is missing, unknown or bad', () => {
    const bad = [
      [['check'], /--base/], [['nope', '--base', 'main'], /check/], [[...base, '--stage', 'static', '--x'], /--x/], [[...base, '--stage', 'static,bogus'], /bogus/],
      [[...base, '--stage', 'branch'], /--cover-cmd/], [[...base, '--stage', 'branch', '--cover-cmd', 'c'], /\{out\}/], [[...base, '--stage', 'blank'], /--test-cmd/],
      [[...base, '--stage', 'blank', '--test-cmd', 'node --test'], /\{file\}/], [[...base, '--stage', 'kill', '--test-cmd', 'n {file}'], /--mutation/],
      [[...base, '--stage', 'static', '--branch-min', '101'], /0-100/], [[...base, '--stage', 'static', '--branch-min', '5.5'], /0-100/], [[...base, '--stage', 'static', '--repo'], /--repo/],
    ];
    for (const [argv, re] of bad) assert.throws(() => parseArgs(argv), e => e instanceof UsageError && re.test(e.message), argv.join(' '));
  });
});

describe('the ADRs that cover a change', () => {
  // Allow / happy
  it('should match across folders for **, inside one folder for * and one character for ? when a glob is read', () => {
    assert.equal(globRe('skills/test-quality/**').test('skills/test-quality/a/b.mjs'), true);
    assert.equal(globRe('**/*.py').test('x/y/z.py'), true);
    assert.equal(globRe('**/*.py').test('z.py'), true);
    assert.equal(globRe('src/*.mjs').test('src/a/b.mjs'), false);
    assert.equal(globRe('a?.md').test('ab.md'), true);
    assert.equal(globRe('a.md').test('aXmd'), false);
    assert.equal(globRe('src/**/a.mjs').test('src/xa.mjs'), false);
    assert.equal(globRe('src/**/a.mjs').test('src/a.mjs'), true);
  });

  // Allow / happy
  it('should pick an ADR when its front-matter touches match a changed file', () => {
    const r = repo({
      'docs/adr/0001-a.md': '---\ntouches:\n  - "src/**"\ndod: a\n---\n# A\n', 'docs/adr/0002-b.md': "---\ntouches:\n  - 'lib/*'\n---\n# B\n", 'docs/adr/0003-c.md': '# no front matter\n',
    });
    assert.deepEqual(adrsFor(r.dir, ['src/x/y.mjs', 'test/a.test.mjs']).map(a => a.path), ['docs/adr/0001-a.md']);
    assert.deepEqual(adrsFor(r.dir, ['lib/a.py']).map(a => a.path), ['docs/adr/0002-b.md']);
  });

  // Allow / edge
  it('should give no ADR when the repo has no docs/adr folder', () => {
    assert.deepEqual(adrsFor(repo({ 'a.txt': 'x\n' }).dir, ['a.txt']), []);
  });

  // Allow / edge
  it('should leave out an ADR when its front matter has no touches list', () => {
    const r = repo({ 'docs/adr/0001-a.md': '---\nstatus: accepted\n---\n# A\n', 'docs/adr/0002-b.md': '---\ntouches:\n  - "src/**"\n---\n# B\n' });
    assert.deepEqual(adrsFor(r.dir, ['src/a.mjs']).map(a => a.path), ['docs/adr/0002-b.md']);
  });
});

describe('the constants of imported sources', () => {
  // Scope / happy
  it('should read the literal constants when a test imports relative JS modules or Python modules', () => {
    const r = repo({ 'src/retry.mjs': 'export const MAX = 3;\n', 'src/index.js': 'export const NAME = "x";\n', 'app/cfg.py': 'LIMIT = 5\n', 'app/__init__.py': 'TOP = 1\n' });
    const js = parseTests("import { MAX } from '../src/retry.mjs';\nimport { NAME } from '../src';\nimport x from 'pkg';\n", 'mjs');
    assert.deepEqual(sourceConstsOf(r.dir, 'test/a.test.mjs', js), { '../src/retry.mjs': { MAX: 3 }, '../src': { NAME: 'x' } });
    const py = parseTests('from app.cfg import LIMIT\nimport app\nfrom os import path\n', 'py');
    assert.deepEqual(sourceConstsOf(r.dir, 'tests/test_a.py', py), { 'app.cfg': { LIMIT: 5 }, app: { TOP: 1 } });
    assert.deepEqual(sourceConstsOf(r.dir, 'app/test_b.py', parseTests('from .cfg import LIMIT\n', 'py')), { '.cfg': { LIMIT: 5 } });
    assert.deepEqual(sourceConstsOf(r.dir, 'app/sub/test_c.py', parseTests('from ..cfg import LIMIT\n', 'py')), { '..cfg': { LIMIT: 5 } });
  });

  // Scope / edge
  it('should skip an import when it leaves the repo or names a test file', () => {
    const r = repo({ 'test/h.mjs': 'export const H = 1;\n' });
    const js = parseTests("import { H } from './h.mjs';\nimport { Z } from '../../../z.mjs';\n", 'mjs');
    assert.deepEqual(sourceConstsOf(r.dir, 'test/a.test.mjs', js), {});
  });
});

describe('the import graph of the kill stage', () => {
  // Kill / fail
  // allow: Kill A31
  it('should say a test reaches a source only when the mutation skill import graph lists the test', () => {
    const select = { testsFor: (src, tests) => (src === 'src/a.mjs' ? tests : []) };
    const reaches = reachesWith(select, '/r');
    assert.deepEqual([reaches('t/a.test.mjs', 'src/a.mjs'), reaches('t/a.test.mjs', 'src/b.mjs')], [true, false]);
  });
});

describe('the tests the kill stage runs', () => {
  const SRC = [
    "import { test } from 'node:test';",
    "import assert from 'node:assert/strict';",
    '// allow: Kill A31',
    "test('should throw when the flag is bad', () => { assert.throws(() => f('x')); });",
    "test('should give two when read', () => { assert.equal(f(1), 2); });",
    '// allow: Kill Nope',
    "test('should give three when read', () => { assert.equal(f(2), 3); });",
    '',
  ].join('\n');
  const files = [{ file: 't/a.test.mjs', lines: null, parsed: parseTests(SRC, 'mjs') }];

  // Allow / happy
  it('should leave out a test with a valid Kill allow tag and note it when the answer id is valid', () => {
    const k = killTargets(files, new Set(['A31']));
    assert.deepEqual(k.added.map(t => t.name), ['should give two when read', 'should give three when read']);
    assert.deepEqual(k.notes, ['t/a.test.mjs:4 should throw when the flag is bad: not checked by Kill (allow: Kill A31)']);
  });

  // Allow / fail
  it('should keep every test when no allow id is valid', () => {
    const k = killTargets(files, new Set());
    assert.deepEqual([k.added.length, k.notes], [3, []]);
  });

  // Kill / happy
  it('should leave out an old test with a note when only the fixture it calls changed', () => {
    const src = name => SRC.replace("when read', () => { assert.equal(f(1)", `when read', () => { const fx = ${name}(); fx.open(); assert.equal(f(1)`) + 'function one() {}\nfunction two() {}\n';
    const k = killTargets([{ file: 't/a.test.mjs', lines: new Set([5]), parsed: parseTests(src('two'), 'mjs'), before: parseTests(src('one'), 'mjs') }], new Set());
    assert.deepEqual(k, { added: [], notes: ['t/a.test.mjs:5 should give two when read: an old test that checks the same as before; not checked by Kill'] });
  });
});

describe('main in this process', () => {
  const TAUT = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\ntest('should be three when read', () => { const x = 3; assert.equal(x, 3); });\n";

  // Fail / happy
  it('should exit 1 and list each finding with file, line, check and fix when an added test is a tautology', async () => {
    const r = repo({ 'README.md': 'x\n' });
    r.branch('feat');
    r.write({ 'test/a.test.mjs': TAUT });
    const out = await main([...base, '--stage', 'static', '--repo', r.dir], { cwd: r.dir });
    assert.equal(out.code, 1);
    assert.deepEqual(out.out.findings.map(f => `${f.check} ${f.file}:${f.line}`), ['Taut test/a.test.mjs:3']);
    assert.match(out.lines[0], /^TQ Taut test\/a\.test\.mjs:3 .+; fix: .+/);
    assert.equal(out.out.ok, false);
  });

  // Scope / edge
  it('should give an empty result for the asked stage only when the branch changed no source', async () => {
    const r = repo({ 'test/a.test.mjs': TAUT });
    r.branch('feat');
    r.write({ 'README.md': 'y\n' });
    const only = async stage => { const { code, out } = await main([...base, '--stage', stage, '--cover-cmd', 'c {out}', '--repo', '.'], { cwd: r.dir }); return [code, out.branch.pct, out.condition.total, out.condition.ran]; };
    assert.deepEqual([await only('condition'), await only('branch')], [[0, null, 0, 0], [0, 100, null, null]]);
  });

  // Scope / fail
  it('should exit 0 when the tautology is in a test the branch did not touch', async () => {
    const r = repo({ 'test/a.test.mjs': TAUT });
    r.branch('feat');
    r.write({ 'README.md': 'y\n' });
    const out = await main([...base, '--stage', 'static', '--repo', '.'], { cwd: r.dir });
    assert.deepEqual([out.code, out.out], [0, { ok: true, findings: [], skipped: [], notChecked: [], notes: [], branch: { pct: null, min: 100 }, condition: { total: null, ran: null } }]);
  });

  // Scope / edge
  it('should flag a test with no assert when the branch deletes the only assert of an existing test', async () => {
    const r = repo({ 'src/sum.mjs': 'export const sum = (a, b) => a + b;\n', 'test/sum.test.mjs': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sum } from '../src/sum.mjs';\ntest('should add when two numbers', () => {\n  const r = sum(2, 3);\n  assert.equal(r, 5);\n});\n" });
    r.branch('feat');
    r.write({ 'test/sum.test.mjs': "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { sum } from '../src/sum.mjs';\ntest('should add when two numbers', () => {\n  const r = sum(2, 3);\n});\n" });
    r.commit('weaken');
    const out = await main([...base, '--stage', 'static', '--repo', r.dir], { cwd: r.dir });
    assert.deepEqual([out.code, out.out.findings.map(f => `${f.check} ${f.file}:${f.line}`)], [1, ['NoAssert test/sum.test.mjs:4']]);
  });

  // Scope / fail
  it('should exit 0 when the branch deletes a whole test between two untouched tautologies', async () => {
    const t = n => `test('should be three when read ${n}', () => { const x = 3; assert.equal(x, 3); });\n`;
    const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\n";
    const r = repo({ 'test/a.test.mjs': head + t(1) + t(2) + t(3) });
    r.branch('feat');
    r.write({ 'test/a.test.mjs': head + t(1) + t(3) });
    r.commit('drop');
    const out = await main([...base, '--stage', 'static', '--repo', r.dir], { cwd: r.dir });
    assert.deepEqual([out.code, out.out.findings], [0, []]);
  });

  // Fail / edge
  it('should exit 2 with the error when the base is not a ref', async () => {
    const r = repo({ 'a.txt': 'x\n' });
    const out = await main(['check', '--base', 'nope', '--stage', 'static'], { cwd: r.dir });
    assert.equal(out.code, 2);
    assert.equal(out.out.ok, false);
    assert.match(out.out.error, /nope/);
  });

  // Fail / edge
  it('should exit 2 with a usage line when cli.mjs or tq.mjs is started with no command', () => {
    for (const entry of ['./cli.mjs', './tq.mjs']) {
      const p = spawnSync(process.execPath, [fileURLToPath(new URL(entry, import.meta.url))], { encoding: 'utf8' });
      assert.equal(p.status, 2, `${entry}: ${p.stderr}`);
      assert.match(JSON.parse(p.stdout).error, /must be check/);
    }
  });

  // Branch / edge
  it('should give 100 percent without running the cover command when no source line changed', async () => {
    const r = repo({ 'README.md': 'x\n' });
    r.branch('feat');
    r.write({ 'README.md': 'y\n' });
    const out = await main([...base, '--stage', 'branch', '--cover-cmd', 'exit 1 {out}'], { cwd: r.dir });
    assert.deepEqual([out.code, out.out.branch], [0, { pct: 100, min: 100 }]);
  });

  // Branch / edge
  it('should stop the cover command after 600 seconds when it does not end', async t => {
    const r = repo({ 'src/a.mjs': 'export const a = 1;\n' }), delays = [], real = globalThis.setTimeout;
    r.branch('feat');
    r.write({ 'src/a.mjs': 'export const a = 2;\n' });
    t.mock.method(globalThis, 'setTimeout', (fn, ms, ...rest) => { delays.push(ms); return real(fn, ms, ...rest); });
    await main([...base, '--stage', 'branch', '--cover-cmd', ': > {out}'], { cwd: r.dir });
    assert.ok(delays.includes(600_000), delays.join());
  });

  // Allow / happy
  it('should pass an allow tag only when its id is in the ADR that covers the file', async () => {
    const tagged = TAUT.replace("test('should", "// allow: Taut Taut\ntest('should");
    const r = repo({ 'docs/adr/0001-a.md': '---\ntouches:\n  - "test/**"\n---\n# A\n## Definition of done\n\n- [ ] Taut (happy): x\n' });
    r.branch('feat');
    r.write({ 'test/a.test.mjs': tagged, 'test/b.test.mjs': tagged.replace('allow: Taut Taut', 'allow: Taut Nope') });
    const out = await main([...base, '--stage', 'static'], { cwd: r.dir });
    assert.deepEqual(out.out.findings.map(f => `${f.check} ${f.file}`), ['AllowId test/b.test.mjs', 'Taut test/b.test.mjs']);
    const given = await main([...base, '--stage', 'static', '--adr', join(r.dir, 'docs/adr/0001-a.md')], { cwd: r.dir });
    assert.equal(given.out.findings.length, 2);
    const missing = await main([...base, '--stage', 'static', '--adr', 'nope.md'], { cwd: r.dir });
    assert.equal(missing.code, 2);
  });

  // Fail / edge
  it('should exit 2 naming the flag when --repo does not exist or the --mutation file cannot be read', async () => {
    const r = repo({ 'README.md': 'x\n' });
    const noRepo = await main([...base, '--stage', 'static', '--repo', 'nope'], { cwd: r.dir });
    assert.deepEqual([noRepo.code, noRepo.out.error], [2, '--repo nope does not exist']);
    const noFile = await main([...base, '--stage', 'kill', '--test-cmd', 'node --test {file}', '--mutation', 'nope.json'], { cwd: r.dir });
    assert.equal(noFile.code, 2);
    assert.match(noFile.out.error, /^--mutation .*nope\.json: ENOENT/);
  });

  // Blank / edge
  it('should list a test file as skipped with the reason when its runner gets no stub config', async () => {
    const r = repo({ 'jest.config.ts': 'export default {};\n' });
    r.branch('feat');
    r.write({ 'test/a.test.js': "test('should a when b', () => { expect(f()).toBe(1); });\n" });
    const out = await main([...base, '--stage', 'blank', '--test-cmd', 'jest {file}'], { cwd: r.dir });
    assert.equal(out.code, 0);
    assert.deepEqual(out.out.skipped, [{ file: 'test/a.test.js', reason: 'blank: the jest config jest.config.ts is TypeScript, which the generated config cannot load without ts-node' }]);
  });

  // NoData / happy
  it('should let a changed source file with no branch data pass only when it carries a NoData tag with an answer id of the ADR', async () => {
    const r = repo({ 'docs/adr/0001-a.md': '---\ntouches:\n  - "src/**"\n---\n# A\n### A3: why\n## Definition of done\n\n- [ ] NoData (happy): x\n' });
    r.branch('feat');
    r.write({ 'src/site.py': '# allow: NoData A3\nx = 1\n', 'src/other.py': 'y = 2\n', 'src/dod.py': '# allow: NoData NoData\nz = 3\n' });
    const out = await main([...base, '--stage', 'branch', '--cover-cmd', ': > {out}'], { cwd: r.dir });
    assert.deepEqual(out.out.findings.map(f => `${f.check} ${f.file}:${f.line}`), ['AllowId src/dod.py:1', 'NoData src/dod.py:1', 'NoData src/other.py:1']);
  });

  // Fail / edge
  it('should resolve a linked cwd to its real path when main runs in this process', async () => {
    const r = repo({ 'README.md': 'x\n' });
    r.branch('feat');
    r.write({ 'test/a.test.mjs': TAUT });
    const link = join(realpathSync(mkdtempSync(join(tmpdir(), 'tq-link-'))), 'repo');
    symlinkSync(r.dir, link);
    try {
      const out = await main([...base, '--stage', 'static'], { cwd: link });
      assert.deepEqual(out.out.findings.map(f => f.file), ['test/a.test.mjs']);
    } finally { rmSync(join(link, '..'), { recursive: true, force: true }); }
  });

  // Kill / edge
  it('should flag an added test and only note an old one when both run a mutant line and kill nothing', async () => {
    const line = (name, setup = '') => `test('${name}', () => { ${setup}assert.equal(typeof total(1), 'number'); });\n`;
    const head = "import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from '../src/a.mjs';\n" + '// the text that lets git see the move\n'.repeat(9);
    const r = repo({ 'src/a.mjs': 'export const total = n => n + 1;\n', 'test/old.test.mjs': head + line('should give a number when called') });
    r.branch('feat');
    r.git('mv', 'test/old.test.mjs', 'test/a.test.mjs');
    r.write({ 'src/a.mjs': 'export const total = n => n + 2;\n', 'test/a.test.mjs': head + line('should give a number when called').replace(' });', ' /* why */ });') + line('should be numeric when called') });
    r.commit('edit');
    const { mutants: { generateMutants } } = await loadMutation(fileURLToPath(new URL('../mutation', import.meta.url)));
    const id = generateMutants('src/a.mjs', 'export const total = n => n + 2;\n', [1]).find(m => m.newLine.includes('n - 2')).id;
    const file = join(r.dir, '.git', 'mutation.json');
    writeFileSync(file, JSON.stringify({ mutants: [{ id, file: 'src/a.mjs', line: 1, result: 'killed', by: 'test/b.test.mjs' }] }));
    const out = await main([...base, '--stage', 'kill', '--test-cmd', 'node --test {file}', '--mutation', file], { cwd: r.dir });
    assert.deepEqual(out.out.findings.map(f => `${f.check} ${f.file}:${f.line}`), ['Kill test/a.test.mjs:14']);
    assert.deepEqual(out.out.notes, ['test/a.test.mjs:13 should give a number when called: an old test that checks the same as before; not checked by Kill']);
  });

  // no mutant changes what this checks (#138); it fails when that code is broken by hand
  // allow: Kill Stopped
  // Kill / edge
  it('should end the command that runs and start no other one when its signal is aborted', { timeout: 60000 }, async () => {
    const r = repo({ 'src/a.mjs': 'export const total = n => n + 1;\n' }), log = join(r.dir, '.git', 'runs');
    r.branch('feat');
    const file = join(r.dir, '.git', 'mutation.json'), text = 'export const total = n => n + 2;\n';
    r.write({ 'src/a.mjs': text, 'test/a.test.mjs': `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { total } from '../src/a.mjs';\ntest('should add 2 when called', () => { assert.equal(total(1), 3); });\n` });
    r.commit('edit');
    const { mutants: { generateMutants } } = await loadMutation(fileURLToPath(new URL('../mutation', import.meta.url)));
    writeFileSync(file, JSON.stringify({ mutants: generateMutants('src/a.mjs', text, [1]).map(({ id }) => ({ id, file: 'src/a.mjs', line: 1, result: 'killed', by: 'test/b.test.mjs' })) }));
    const runs = () => (existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).length : 0);
    const node = JSON.stringify(process.execPath), plain = `${node} --test {file}`, note = `echo x >> '${log}'`;
    // [stage, its options, how many runs have started when the signal comes]; a run that must hold sleeps far longer than the test may take
    const cases = [
      ['branch', ['--cover-cmd', `${note}; sleep 300; : > {out}`], 1],
      ['kill', ['--test-cmd', `${note}; sleep 300; ${plain}`, '--mutation', file], 1],
      ['kill', ['--test-cmd', `${note}; grep -q 'n + 2' src/a.mjs || sleep 300; ${plain}`, '--mutation', file], 2],
    ];
    const env = { ...process.env };
    for (const [stage, args, from] of cases) {
      rmSync(log, { force: true });
      const stop = new AbortController(), run = main([...base, '--stage', stage, ...args], { cwd: r.dir, env, signal: stop.signal });
      while (runs() < from) await new Promise(done => setImmediate(done));
      stop.abort();
      const had = runs();
      await run;
      assert.equal(runs(), had, `${stage}: no other command started`);
    }
  });

  // Lang / happy
  it('should name a test file in another language as not checked when the branch adds it', async () => {
    const r = repo({ 'README.md': 'x\n' });
    r.branch('feat');
    writeFileSync(join(r.dir, 'a_test.go'), 'package a\n');
    const out = await main([...base, '--stage', 'static'], { cwd: r.dir });
    assert.deepEqual([out.code, out.out.notChecked], [0, ['a_test.go']]);
  });
});
