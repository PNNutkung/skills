// The Node stub loader of the blank-source run (ADR 0028 "Stubs for the blank-source run", DoD Blank): `node --import <this file>` with TQ_STUB_ROOT=<repo>
// resolves every relative import (and require) of a non-test JS/TS source file inside the repo to a generated module. Each named and default export of
// that module is a stub that throws an Error with code TQ_STUB when it is called, constructed or read. node_modules, test files, test helpers and fixtures
// load as they are (a source under helpers/ is stubbed). TQ_STUB_FILES (absolute paths joined by the path delimiter) limits the stubs to those files.
// Without TQ_STUB_ROOT the file registers nothing, so importing it (a unit test) changes no module resolution.
import { readFileSync } from 'node:fs';
import { delimiter, dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import module from 'node:module';
import { isMainThread } from 'node:worker_threads';
import { DOC, TEST, langOf } from './select.mjs';

export const STUB_MARK = 'tq-stub';
const HELPER = /(^|\/)(fixtures|__mocks__)\//; // test helpers sit in test folders (TEST); a src/helpers/ module is source
const TOOL_CONFIG = /\.config\.[^./]+$/i; // jest.config.js, vite.config.ts: read by the runner, not by a test
const ID = '[A-Za-z_$][\\w$]*';
const DECL = new RegExp(`\\bexport\\s+(?:declare\\s+)?(?:default\\s+)?(?:async\\s+)?(?:abstract\\s+)?(?:function\\s*\\*?|class|enum|const|let|var)\\s+(${ID})`, 'g');
const DESTRUCT = /\bexport\s+(?:const|let|var)\s+\{([^}]*)\}/g;
const LIST = /\bexport\s*\{([^}]*)\}/g;
const STAR_AS = new RegExp(`\\bexport\\s*\\*\\s*as\\s+(${ID})`, 'g');
const STAR = /\bexport\s*\*\s*from\s*(['"])([^'"]+)\1/g;
const DEFAULT = /\bexport\s+default\b/;
// `module.exports = { ... }`: the first head, then the first `}` that ends a line after it (two linear passes; one lazy regex was quadratic on hostile text)
const CJS_HEAD = /\bmodule\.exports\s*=\s*\{/;
const CJS_END = /\}[^\S\n\r\u2028\u2029]*(?:;[^\S\n\r\u2028\u2029]*)?$/gm;
const cjsObject = text => {
  const h = CJS_HEAD.exec(text);
  if (!h) return null;
  CJS_END.lastIndex = h.index + h[0].length;
  const e = CJS_END.exec(text);
  return e && { index: h.index, body: text.slice(h.index + h[0].length, e.index) };
};
const CJS_PROP = new RegExp(`\\b(?:module\\.)?exports\\.(${ID})\\s*=`, 'g');

// `a as b` -> b; `e: ee` (a destructured rename) -> ee; `type X` -> null
const aliasOf = part => {
  const p = part.trim().replace(/^\.{3}\s*/, ''); // `...rest` exports rest
  if (!p || /^type\s/.test(p)) return null;
  const m = new RegExp(`(?:\\bas|:)\\s*(${ID}|'[^']*'|"[^"]*")\\s*$`).exec(p) || new RegExp(`^(${ID}|'[^']*'|"[^"]*")`).exec(p);
  return m ? m[1].replace(/^['"]|['"]$/g, '') : null;
};

/** The export names of a module's source text, found by regex: {names (in source order, no default), hasDefault, starFrom: [specifier]}. */
export function exportNames(source) {
  const text = String(source).replace(/\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g, '$1');
  const found = [];
  let hasDefault = DEFAULT.test(text);
  const add = (index, name) => { if (name === 'default') hasDefault = true; else if (name) found.push([index, name]); };
  for (const m of text.matchAll(DECL)) if (!/\bexport\s+default\b/.test(m[0])) add(m.index, m[1]);
  for (const m of text.matchAll(DESTRUCT)) m[1].split(',').forEach((p, i) => add(m.index + i / 1000, aliasOf(p)));
  for (const m of text.matchAll(LIST)) m[1].split(',').forEach((p, i) => add(m.index + i / 1000, aliasOf(p)));
  for (const m of text.matchAll(STAR_AS)) add(m.index, m[1]);
  const cjs = cjsObject(text);
  if (cjs) {
    hasDefault = true;
    cjs.body.split(',').forEach((p, i) => add(cjs.index + i / 1000, aliasOf(p.replace(/\(.*$/s, '').replace(/:.*$/s, ''))));
  }
  for (const m of text.matchAll(CJS_PROP)) { hasDefault = true; add(m.index, m[1]); }
  const names = [...new Set(found.sort((a, b) => a[0] - b[0]).map(([, n]) => n))];
  return { names, hasDefault, starFrom: [...text.matchAll(STAR)].map(m => m[2]) };
}

/** Whether a resolved file path becomes a stub: a JS/TS source inside root (not node_modules, a test or a test helper, a fixture, a doc or a tool config
 * file such as vite.config.ts). A source under helpers/ or with config in its name (loadConfig.mjs) is a stub: a real test of it must fail there. */
export function shouldStub(file, { root, files } = {}) {
  if (!root || !file.startsWith(root.endsWith(sep) ? root : root + sep)) return false;
  if (files && !files.has(file)) return false;
  const rel = file.slice(root.length).replace(/^[\\/]+/, '').split(sep).join('/');
  if (/(^|\/)node_modules\//.test(rel) || TEST.test(rel) || HELPER.test(rel) || DOC.test(rel) || !langOf(rel)) return false;
  return !TOOL_CONFIG.test(rel.split('/').pop());
}

/** The source of the stub module for `file`: one stub per name, plus a default export. */
export function stubSource(file, { names }) {
  const unique = [...new Set(names.filter(n => n !== 'default'))];
  return [
    `const FILE = ${JSON.stringify(file)};`,
    'const fail = name => { const e = new Error(`TQ_STUB: ${name} of ${FILE} is a stub in the test-quality blank-source run; a test that passes here does not use the code`); e.code = "TQ_STUB"; throw e; };',
    'const stub = name => new Proxy(function () {}, { apply: () => fail(name), construct: () => fail(name), get: () => fail(name), set: () => fail(name), has: () => fail(name), ownKeys: () => fail(name), getOwnPropertyDescriptor: () => fail(name), defineProperty: () => fail(name), deleteProperty: () => fail(name) });',
    ...unique.map((n, i) => `const s${i} = stub(${JSON.stringify(n)}); export { s${i} as ${JSON.stringify(n)} };`),
    'export default stub("default");',
    '',
  ].join('\n');
}

const config = env => {
  const root = env.TQ_STUB_ROOT;
  if (!root) return null;
  const files = env.TQ_STUB_FILES ? new Set(env.TQ_STUB_FILES.split(delimiter).filter(Boolean)) : undefined;
  return { root, files };
};
const then = (r, fn) => (r && typeof r.then === 'function' ? r.then(fn) : fn(r));

/** The resolve hook (sync for module.registerHooks, async when next is async). env: for tests; the hooks use process.env. */
export function resolve(specifier, context, next, env = process.env) {
  return then(next(specifier, context), r => {
    const cfg = config(env);
    if (!cfg || !/^\.\.?(\/|$)/.test(specifier) || !r?.url?.startsWith('file:')) return r;
    const file = fileURLToPath(r.url);
    return shouldStub(file, cfg) ? { ...r, url: `${r.url.split('?')[0]}?${STUB_MARK}`, format: 'module', shortCircuit: true } : r;
  });
}

/** The export names of a file and of the files it re-exports with `export *` (each read once). */
export function namesOf(file, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { return []; }
  const own = exportNames(text);
  return [...own.names, ...own.starFrom.filter(s => s.startsWith('.')).flatMap(s => namesOf(join(dirname(file), s), seen))];
}

/** The load hook: a marked url gets stub source; any other url goes to the next hook. */
export function load(url, context, next) {
  const u = new URL(url);
  if (u.protocol !== 'file:' || u.search !== `?${STUB_MARK}`) return next(url, context);
  u.search = '';
  const file = fileURLToPath(u);
  return { format: 'module', source: stubSource(file, { names: namesOf(file) }), shortCircuit: true };
}

if (process.env.TQ_STUB_ROOT && isMainThread) {
  if (typeof module.registerHooks === 'function') module.registerHooks({ resolve, load });
  else module.register(import.meta.url); // Node before 22.15: the same hooks, run on the loader thread (not the main thread, so it registers once)
}
