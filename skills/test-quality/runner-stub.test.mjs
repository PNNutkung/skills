// Unit tests for runner-stub.mjs (ADR 0028 "Stubs for the blank-source run", third bullet; DoD Blank): jest and vitest load modules through their own
// module system, so the blank run gives each a temp config that extends the user's and maps every imported repo source to a stub whose exports throw.
// The generated files are loaded here with a fake defaultResolver / this.resolve; a real jest or vitest run is at the end and skips when the runner is
// not installed.
//   node --test skills/test-quality/runner-stub.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { blankRun } from './blank.mjs';
import { makeRepo } from './fixtures/gitrepo.mjs';
import { cjsStubSource, ownRunner, runnerSetup, stubMap, userConfigOf } from './runner-stub.mjs';

const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));
const tmp = () => { const d = realpathSync(mkdtempSync(join(tmpdir(), 'tq-rs-'))); dirs.push(d); return d; };
const repos = [];
after(() => repos.forEach(r => r.cleanup()));
const repo = files => { const r = makeRepo(files); repos.push(r); return r; };
const require = createRequire(import.meta.url);
const throwsStub = fn => assert.throws(fn, e => e.code === 'TQ_STUB');
const SRC = { 'src/cart.js': 'export const MAX = 3;\nexport function total(items) { return items.reduce((s, i) => s + i.price, 0); }\n' };

describe('which runner a test command starts', () => {
  // Blank / happy
  it('should name jest or vitest when the command runs one of them', () => {
    assert.equal(ownRunner('npx jest {file}'), 'jest');
    assert.equal(ownRunner('npx vitest run {file}'), 'vitest');
  });

  // Blank / edge
  // allow: Kill A31
  it('should name no runner when the command runs node or pytest', () => {
    assert.equal(ownRunner('node --test {file}'), null);
    assert.equal(ownRunner('python3 -m pytest {file}'), null);
  });

  // Blank / fail
  it('should give the reason and write no config when the command runs neither jest nor vitest', () => {
    assert.deepEqual(runnerSetup({ repo: '/nowhere', cmd: 'node --test {file}', dir: '/nowhere/tmp' }), { error: 'the command runs neither jest nor vitest' });
  });
});

describe('the user config a runner reads', () => {
  // Blank / happy
  it('should take the --config file out of the command when the command names one', () => {
    const d = tmp();
    mkdirSync(join(d, 'cfg'));
    writeFileSync(join(d, 'cfg/j.js'), 'module.exports = {};\n');
    for (const [cmd, rest] of [['npx jest --config cfg/j.js {file}', 'npx jest {file}'], ['npx jest -c cfg/j.js {file}', 'npx jest {file}'], ['npx vitest run --config=cfg/j.js {file}', 'npx vitest run {file}']]) {
      assert.deepEqual(userConfigOf({ repo: d, cmd, runner: ownRunner(cmd) }), { cmd: rest, config: join(d, 'cfg/j.js'), pkg: null }, cmd);
    }
  });

  // Blank / happy
  it('should find the default config file or the package.json jest key when the command names none', () => {
    const d = tmp();
    writeFileSync(join(d, 'vite.config.mjs'), 'export default {};\n');
    assert.equal(userConfigOf({ repo: d, cmd: 'vitest run {file}', runner: 'vitest' }).config, join(d, 'vite.config.mjs'));
    writeFileSync(join(d, 'package.json'), JSON.stringify({ jest: { testEnvironment: 'node' } }));
    assert.deepEqual(userConfigOf({ repo: d, cmd: 'jest {file}', runner: 'jest' }), { cmd: 'jest {file}', config: null, pkg: join(d, 'package.json') });
    writeFileSync(join(d, 'jest.config.cjs'), 'module.exports = {};\n');
    assert.equal(userConfigOf({ repo: d, cmd: 'jest {file}', runner: 'jest' }).config, join(d, 'jest.config.cjs'));
  });

  // Blank / edge
  it('should read no package.json jest key when the runner is vitest or a jest config file is found', () => {
    const d = tmp();
    writeFileSync(join(d, 'package.json'), JSON.stringify({ jest: { testEnvironment: 'node' } }));
    assert.deepEqual(userConfigOf({ repo: d, cmd: 'vitest run {file}', runner: 'vitest' }), { cmd: 'vitest run {file}', config: null, pkg: null });
    writeFileSync(join(d, 'jest.config.cjs'), 'module.exports = {};\n');
    assert.deepEqual(userConfigOf({ repo: d, cmd: 'jest {file}', runner: 'jest' }), { cmd: 'jest {file}', config: join(d, 'jest.config.cjs'), pkg: null });
  });

  // Blank / fail
  it('should give the reason when the jest config is TypeScript', () => {
    const d = tmp();
    writeFileSync(join(d, 'jest.config.ts'), 'export default {};\n');
    assert.match(userConfigOf({ repo: d, cmd: 'jest {file}', runner: 'jest' }).error, /jest\.config\.ts is TypeScript/);
  });

  // Blank / edge
  it('should give the reason when the named config file does not exist', () => {
    assert.match(userConfigOf({ repo: tmp(), cmd: 'jest --config nope.js {file}', runner: 'jest' }).error, /nope\.js does not exist/);
  });
});

describe('the stub of each source module', () => {
  // Blank / happy
  it('should map every source file of the repo and no test, helper or config file when the stubs are written', () => {
    const r = repo({ ...SRC, 'src/util/index.ts': 'export const f = () => 1;\n', 'test/cart.test.js': '', 'test/helpers/h.js': '', 'jest.config.js': '', 'README.md': '' });
    const d = tmp();
    const map = stubMap({ repo: r.dir, dir: d, kind: 'cjs' });
    assert.deepEqual(Object.keys(map).sort(), [join(r.dir, 'src/cart.js'), join(r.dir, 'src/util/index.ts')]);
    const m = require(map[join(r.dir, 'src/cart.js')]);
    assert.equal(m.__esModule, true);
    throwsStub(() => m.total([]));
    throwsStub(() => m.default());
  });

  // Blank / fail
  it('should throw TQ_STUB when a CommonJS stub export is read, called or built', () => {
    const d = tmp();
    const f = join(d, 's.cjs');
    writeFileSync(f, cjsStubSource('/r/src/a.js', { names: ['MAX', 'Cls', 'MAX'] }));
    const m = require(f);
    throwsStub(() => m.MAX.value);
    throwsStub(() => new m.Cls());
    throwsStub(() => m.default());
  });

  // Blank / edge
  it('should write an ES module stub when the runner is vitest', async () => {
    const r = repo(SRC);
    const map = stubMap({ repo: r.dir, dir: tmp(), kind: 'esm' });
    const m = await import(pathToFileURL(map[join(r.dir, 'src/cart.js')]).href);
    throwsStub(() => m.total([]));
    throwsStub(() => m.MAX.x);
  });
});

describe('the jest config the blank run writes', () => {
  // Blank / happy
  it('should extend the user config and point the resolver at the stubs when jest runs', async () => {
    const r = repo({ ...SRC, 'jest.config.cjs': "module.exports = { testEnvironment: 'node', roots: ['<rootDir>/test'] };\n" });
    const d = tmp();
    const s = runnerSetup({ repo: r.dir, cmd: 'npx jest {file}', dir: d });
    assert.match(s.cmd, /^npx jest \{file\} --config .*jest\.tq\.config\.cjs$/);
    const cfg = await require(join(d, 'jest.tq.config.cjs'))();
    assert.equal(cfg.testEnvironment, 'node');
    assert.deepEqual(cfg.roots, ['<rootDir>/test']);
    assert.equal(cfg.rootDir, r.dir);
    const resolver = require(cfg.resolver);
    const real = join(r.dir, 'src/cart.js');
    assert.match(resolver('../src/cart.js', { defaultResolver: () => real }), /\.cjs$/);
    throwsStub(() => require(resolver('../src/cart.js', { defaultResolver: () => real })).total());
    assert.equal(r.git('status', '--porcelain'), '');
  });

  // Blank / edge
  it('should leave a bare package import and the user resolver result as they are when jest resolves them', async () => {
    const r = repo({ ...SRC, 'res.cjs': "module.exports = (p, o) => p === 'x' ? '/elsewhere/x.js' : o.defaultResolver(p, o);\n", 'package.json': JSON.stringify({ jest: { resolver: '<rootDir>/res.cjs' } }) });
    const d = tmp();
    runnerSetup({ repo: r.dir, cmd: 'jest {file}', dir: d });
    const cfg = await require(join(d, 'jest.tq.config.cjs'))();
    const resolver = require(cfg.resolver);
    assert.equal(resolver('x', { defaultResolver: () => '/never' }), '/elsewhere/x.js');
    assert.equal(resolver('lodash', { defaultResolver: () => join(r.dir, 'src/cart.js') }), join(r.dir, 'src/cart.js'));
    delete process.env.TQ_JEST_USER_RESOLVER;
  });
});

describe('the vitest config the blank run writes', () => {
  // Blank / happy
  it('should extend the user config with a plugin that resolves a source import to its stub when vitest runs', async () => {
    const r = repo({ ...SRC, 'vitest.config.mjs': "export default { test: { environment: 'node' }, plugins: [{ name: 'mine' }] };\n" });
    const d = tmp();
    const s = runnerSetup({ repo: r.dir, cmd: 'npx vitest run {file}', dir: d });
    assert.match(s.cmd, /^npx vitest run \{file\} --config .*vitest\.tq\.config\.mjs$/);
    const cfg = await (await import(pathToFileURL(join(d, 'vitest.tq.config.mjs')).href)).default({ mode: 'test', command: 'serve' });
    assert.deepEqual(cfg.test, { environment: 'node' });
    assert.equal(cfg.root, r.dir);
    assert.deepEqual(cfg.plugins.map(p => p.name), ['tq-stub', 'mine']);
    const real = join(r.dir, 'src/cart.js');
    const stub = await cfg.plugins[0].resolveId.call({ resolve: async () => ({ id: `${real}?v=1` }) }, '../src/cart.js', join(r.dir, 'test/a.test.js'), {});
    const m = await import(pathToFileURL(stub).href);
    throwsStub(() => m.total());
  });

  // Blank / edge
  it('should not stub a bare import or an external module when vitest resolves it', async () => {
    const r = repo(SRC);
    const d = tmp();
    runnerSetup({ repo: r.dir, cmd: 'vitest run {file}', dir: d });
    const cfg = await (await import(pathToFileURL(join(d, 'vitest.tq.config.mjs')).href)).default({ mode: 'test', command: 'serve' });
    const plugin = cfg.plugins[0];
    const real = join(r.dir, 'src/cart.js');
    assert.equal(await plugin.resolveId.call({ resolve: async () => ({ id: real }) }, 'cart', '/x.js', {}), null);
    assert.equal(await plugin.resolveId.call({ resolve: async () => ({ id: real, external: true }) }, './cart.js', '/x.js', {}), null);
    assert.equal(await plugin.resolveId.call({ resolve: async () => null }, './gone.js', '/x.js', {}), null);
  });
});

const has = bin => spawnSync('sh', ['-c', `command -v ${bin}`]).status === 0;
const TAUT = [
  "import { total } from '../src/cart.js';",
  "test('should sum the prices when the cart has items', () => { expect(total([{ price: 2 }, { price: 3 }])).toBe(5); });",
  "test('should hold three when the limit is read', () => { const limit = 3; expect(limit).toBe(3); });",
].join('\n');

describe('a real run of the runner', () => {
  // Blank / happy
  // allow: Skip Lang
  it('should flag only the tautology when jest runs the file with the sources stubbed', { skip: !has('jest') && 'jest is not installed here: the generated config is checked above' }, async () => {
    const r = repo({ ...SRC, 'package.json': JSON.stringify({ type: 'commonjs' }), 'test/cart.test.js': TAUT });
    const out = await blankRun({ repo: r.dir, file: 'test/cart.test.js', lang: 'js', testCmd: 'jest {file}' });
    assert.deepEqual(out.findings.map(f => f.line), [3]);
  });

  // Blank / happy
  // allow: Skip Lang
  it('should flag only the tautology when vitest runs the file with the sources stubbed', { skip: !has('vitest') && 'vitest is not installed here: the generated config is checked above' }, async () => {
    const r = repo({ ...SRC, 'test/cart.test.js': `import { test, expect } from 'vitest';\n${TAUT}` });
    const out = await blankRun({ repo: r.dir, file: 'test/cart.test.js', lang: 'js', testCmd: 'vitest run {file}' });
    assert.deepEqual(out.findings.map(f => f.line), [4]);
  });
});
