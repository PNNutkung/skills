// Unit and integration tests for stub-loader.mjs (ADR 0028 "Stubs for the blank-source run", DoD Blank): which imports become stubs, the export names a
// stub gets, how a stub fails, and a real node process started with --import that loads a stub for a source file and the real module for the rest.
//   node --test skills/test-quality/stub-loader.test.mjs
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { exportNames, load, namesOf, resolve, shouldStub, stubSource, STUB_MARK } from './stub-loader.mjs';

const LOADER = fileURLToPath(new URL('./stub-loader.mjs', import.meta.url));
const dirs = [];
after(() => dirs.forEach(d => rmSync(d, { recursive: true, force: true })));
const tree = files => {
  const d = realpathSync(mkdtempSync(join(tmpdir(), 'tq-stub-')));
  dirs.push(d);
  for (const [p, t] of Object.entries(files)) { mkdirSync(dirname(join(d, p)), { recursive: true }); writeFileSync(join(d, p), t); }
  return d;
};
const importText = async text => import(`data:text/javascript,${encodeURIComponent(text)}`);
const caught = fn => { try { fn(); } catch (e) { return e; } return null; };

describe('export names of a real module', () => {
  // Blank / happy
  it('should list the ESM declarations, export lists, re-export aliases and default when the module exports them', () => {
    const src = [
      'export function f() {}', 'export async function g() {}', 'export function* h() {}', 'export const A = 1;', 'export let b = 2;', 'export var c;',
      'export class K {}', 'export const { d, e: ee } = obj;', 'const x = 1, y = 2; export { x, y as why };', "export { z } from './z.mjs';",
      "export * as ns from './n.mjs';", 'export default 5;', 'export type T = number;', 'export interface I {}', 'export enum E { A }', 'export abstract class Ab {}',
    ].join('\n');
    assert.deepEqual(exportNames(src), { names: ['f', 'g', 'h', 'A', 'b', 'c', 'K', 'd', 'ee', 'x', 'why', 'z', 'ns', 'E', 'Ab'], hasDefault: true, starFrom: [] });
  });

  // Blank / edge
  it('should list the CommonJS exports and the star re-exports when the module uses them', () => {
    const src = 'module.exports = { a, b: 1, c() {}, "d": 2 };\nexports.e = 1;\nmodule.exports.f = 2;\nexport * from "./more.mjs";\nexport { q as default };';
    assert.deepEqual(exportNames(src), { names: ['a', 'b', 'c', 'd', 'e', 'f'], hasDefault: true, starFrom: ['./more.mjs'] });
  });

  // Blank / edge
  it('should count a default export when it is a renamed list entry, a named default function or a CommonJS object', () => {
    assert.deepEqual(exportNames('const q = 1;\nexport { q as default, type T, r };'), { names: ['r'], hasDefault: true, starFrom: [] });
    assert.deepEqual(exportNames('export default function named() {}'), { names: [], hasDefault: true, starFrom: [] });
    assert.deepEqual(exportNames('module.exports = { a };'), { names: ['a'], hasDefault: true, starFrom: [] });
    assert.deepEqual(exportNames('exports.b = 1;'), { names: ['b'], hasDefault: true, starFrom: [] });
  });

  // Blank / edge
  it('should list the CommonJS names when a block that ends a line sits just before module.exports', () => {
    assert.deepEqual(exportNames('function f() {\n}\nmodule.exports = { a, b };\n'), { names: ['a', 'b'], hasDefault: true, starFrom: [] });
  });

  // Blank / fail
  it('should give no names and no default when the module exports nothing', () => {
    assert.deepEqual(exportNames('const x = 1;\n// export const y = 2\n'), { names: [], hasDefault: false, starFrom: [] });
  });

  // Blank / edge
  it('should list a rest element and skip an entry that names nothing when a destructured export or a list has them', () => {
    assert.deepEqual(exportNames('export const { a, ...rest } = o;\nexport { b, 1 };').names, ['a', 'rest', 'b']);
  });

  // Blank / fail
  it('should give no names when the module file or a file it re-exports cannot be read', () => {
    const d = tree({ 'a.mjs': 'export const A = 1;\nexport * from "./gone.mjs";\n' });
    assert.deepEqual(namesOf(join(d, 'a.mjs')), ['A']);
    assert.deepEqual(namesOf(join(d, 'none.mjs')), []);
  });
});

describe('export names of a hostile module', () => {
  for (const [what, text] of [['a CommonJS object followed by 50,000 spaces', `module.exports = {a}${' '.repeat(50000)}x`], ['50,000 CommonJS heads with no end', 'module.exports = {'.repeat(50000)], ['50,000 open comments', '/*'.repeat(50000)]]) {
    // Blank / edge
    it(`should read ${what} in under a second when the module is hostile`, () => {
      const t = performance.now();
      const got = exportNames(text);
      const ms = performance.now() - t;
      assert.deepEqual(got, { names: [], hasDefault: false, starFrom: [] });
      assert.ok(ms < 1000, `${Math.round(ms)} ms`);
    });
  }
});

describe('which files become stubs', () => {
  const root = '/r';
  // Blank / happy
  it('should stub a JS or TS source file inside the repo when the import is relative', () => {
    assert.equal(shouldStub('/r/src/a.mjs', { root }), true);
    assert.equal(shouldStub('/r/lib/b.ts', { root }), true);
  });

  // Blank / edge
  it('should read the root the same way when it ends with a path separator', () => {
    assert.deepEqual(['/r/src/a.mjs', '/rx/a.mjs'].map(f => shouldStub(f, { root: '/r/' })), [true, false]);
  });

  // Blank / fail
  it('should not stub a file when it is a test, a helper, a fixture, a doc, in node_modules or outside the repo', () => {
    const no = ['/r/test/h.mjs', '/r/src/a.test.mjs', '/r/test/helpers/h.mjs', '/r/x/fixtures/f.mjs', '/r/src/__mocks__/m.js', '/r/data.json', '/r/node_modules/p/i.js', '/other/a.mjs', '/rx/a.mjs', '/r/vite.config.mjs', '/r/a.node'];
    assert.deepEqual(no.filter(f => shouldStub(f, { root })), []);
  });

  // Blank / edge
  it('should stub a source when it sits in a helpers folder or has config in its name', () => {
    assert.deepEqual(['/r/src/helpers/sum.mjs', '/r/src/loadConfig.mjs', '/r/lib/config.ts'].filter(f => !shouldStub(f, { root })), []);
  });

  // Blank / edge
  it('should stub only the listed files when a file list is given', () => {
    assert.deepEqual(['/r/src/a.mjs', '/r/src/b.mjs'].map(f => shouldStub(f, { root, files: new Set(['/r/src/b.mjs']) })), [false, true]);
  });
});

describe('a generated stub', () => {
  // Blank / happy
  it('should throw TQ_STUB when a named or default export is called, constructed or read', async () => {
    const m = await importText(stubSource('/r/src/a.mjs', { names: ['f', 'if'], hasDefault: false }));
    assert.deepEqual(Object.keys(m).sort(), ['default', 'f', 'if']);
    for (const use of [() => m.f(1), () => new m.f(), () => m.f.x, () => m.default(), () => m.if.length, () => `${m.f}`, () => ('k' in m.f), () => { m.f.y = 1; }, () => Object.keys(m.f)]) {
      const e = caught(use);
      assert.equal(e?.code, 'TQ_STUB');
      assert.match(e.message, /src\/a\.mjs/);
    }
  });

  // Blank / edge
  it('should keep one export per name when the real module lists a name twice', async () => {
    const m = await importText(stubSource('/r/a.mjs', { names: ['f', 'f', 'default'], hasDefault: true }));
    assert.deepEqual(Object.keys(m).sort(), ['default', 'f']);
  });
});

describe('the resolve and load hooks', () => {
  const root = tree({ 'src/a.mjs': 'export const A = 1;\nexport * from "./b.mjs";\n', 'src/b.mjs': 'export function B() {}\nexport * from "./a.mjs";\n', 'test/h.mjs': 'export const H = 1;\n' });
  const parentURL = pathToFileURL(join(root, 'test/x.test.mjs')).href;
  const next = (spec, ctx) => ({ url: new URL(spec, ctx.parentURL).href, format: 'module' });
  const env = { TQ_STUB_ROOT: root };

  // Blank / happy
  it('should mark a relative import of a source file when the stub root is set', () => {
    const r = resolve('../src/a.mjs', { parentURL }, next, env);
    assert.equal(r.url, `${pathToFileURL(join(root, 'src/a.mjs')).href}?${STUB_MARK}`);
    assert.equal(r.shortCircuit, true);
  });

  // Blank / fail
  it('should pass an import through unchanged when it is bare, a helper or the root is not set', () => {
    assert.equal(resolve('./h.mjs', { parentURL }, next, env).url, pathToFileURL(join(root, 'test/h.mjs')).href);
    assert.equal(resolve('node:fs', { parentURL }, () => ({ url: 'node:fs' }), env).url, 'node:fs');
    assert.equal(resolve('../src/a.mjs', { parentURL }, next, {}).url, pathToFileURL(join(root, 'src/a.mjs')).href);
  });

  // Blank / edge
  it('should mark only the files TQ_STUB_FILES lists when the variable is set', () => {
    const only = { ...env, TQ_STUB_FILES: ['', join(root, 'src/b.mjs')].join(delimiter) };
    assert.equal(resolve('../src/a.mjs', { parentURL }, next, only).url, pathToFileURL(join(root, 'src/a.mjs')).href);
    assert.equal(resolve('../src/b.mjs', { parentURL }, next, only).url, `${pathToFileURL(join(root, 'src/b.mjs')).href}?${STUB_MARK}`);
  });

  // Blank / edge
  it('should wait for an async next resolve when the hooks run off the main thread', async () => {
    const r = await resolve('../src/a.mjs', { parentURL }, async (s, c) => next(s, c), env);
    assert.match(r.url, new RegExp(`\\?${STUB_MARK}$`));
  });

  // Blank / happy
  it('should load stub source with the names of the module and its star re-exports when the url is marked', async () => {
    const r = load(`${pathToFileURL(join(root, 'src/a.mjs')).href}?${STUB_MARK}`, {}, () => assert.fail('next must not run'));
    assert.equal(r.format, 'module');
    const m = await importText(r.source);
    assert.deepEqual(Object.keys(m).sort(), ['A', 'B', 'default']);
  });

  // Blank / fail
  it('should hand the url to the next load hook when it is not marked', () => {
    assert.equal(load('file:///x.mjs', {}, url => ({ source: url })).source, 'file:///x.mjs');
  });
});

describe('a node process started with the loader', () => {
  // Blank / happy
  // it tests the stub mechanism itself: its own node process with the loader, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should give stubs for imported and required sources and real modules for helpers when TQ_STUB_ROOT is set', () => {
    const root = tree({
      'src/a.mjs': 'export const twice = x => 2 * x;\n', 'src/c.cjs': 'module.exports = { inc: x => x + 1 };\n', 'test/h.mjs': 'export const H = 7;\n',
      'test/run.mjs': [
        "import { twice } from '../src/a.mjs';", "import { H } from './h.mjs';", "import { createRequire } from 'node:module';",
        "const { inc } = createRequire(import.meta.url)('../src/c.cjs');",
        'const code = f => { try { f(); return "ran"; } catch (e) { return e.code; } };',
        'console.log(JSON.stringify([code(() => twice(1)), code(() => inc(1)), H]));',
      ].join('\n'),
    });
    const r = spawnSync(process.execPath, ['--import', pathToFileURL(LOADER).href, 'test/run.mjs'], { cwd: root, encoding: 'utf8', env: { ...process.env, TQ_STUB_ROOT: root } });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['TQ_STUB', 'TQ_STUB', 7]);
  });

  // Blank / fail
  // it tests the stub mechanism itself: its own node process with the loader, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should load the real modules when TQ_STUB_ROOT is not set at startup, even when the process sets it later', () => {
    const run = "process.env.TQ_STUB_ROOT = process.cwd();\nconst { twice } = await import('../src/a.mjs');\nconsole.log(twice(2));\n";
    const root = tree({ 'src/a.mjs': 'export const twice = x => 2 * x;\n', 'test/run.mjs': run });
    const env = { ...process.env };
    delete env.TQ_STUB_ROOT;
    const r = spawnSync(process.execPath, ['--import', pathToFileURL(LOADER).href, 'test/run.mjs'], { cwd: root, encoding: 'utf8', env });
    assert.equal(r.stdout.trim(), '4', r.stderr);
  });

  // Blank / edge
  // it tests the stub mechanism itself: its own node process with the loader, on its own tree, with its own TQ_STUB_ROOT
  // allow: Blank Blank
  it('should give stubs through module.register when node has no module.registerHooks', () => {
    const root = tree({
      'src/a.mjs': 'export const twice = x => 2 * x;\n', 'test/old-node.mjs': "import module from 'node:module';\nmodule.registerHooks = undefined;\n",
      'test/run.mjs': "import { twice } from '../src/a.mjs';\ntry { console.log(twice(1)); } catch (e) { console.log(e.code); }\n",
    });
    const r = spawnSync(process.execPath, ['--import', './test/old-node.mjs', '--import', pathToFileURL(LOADER).href, 'test/run.mjs'], { cwd: root, encoding: 'utf8', env: { ...process.env, TQ_STUB_ROOT: root } });
    assert.equal(r.stdout.trim(), 'TQ_STUB', r.stderr);
  });
});
