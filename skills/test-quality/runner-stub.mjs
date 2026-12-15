// The jest and vitest side of the blank-source run (ADR 0028 "Stubs for the blank-source run", third bullet; DoD Blank). Both runners load modules through
// their own module system, which the Node hook of stub-loader.mjs does not reach. runnerSetup({repo, cmd, dir}) writes, in the temp folder `dir` and never
// in the repo: one stub file per source module of the repo (exports that throw TQ_STUB), and a config that extends the user's own config:
//   jest:   jest.tq.config.cjs (the user config, its rootDir kept, plus `resolver`) and jest.tq.resolver.cjs, which maps a relative import that resolves to a
//           repo source to its CommonJS stub (a resolver the user config sets is chained, not replaced);
//   vitest: vitest.tq.config.mjs (the user config, imported statically so vite bundles a TypeScript one, plus a `tq-stub` plugin first), whose resolveId
//           maps the same imports to ES module stubs.
// -> {cmd: the command with `--config <generated>`} or {error: why no config can be made}; blankRun skips the file with that reason.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { namesOf, shouldStub, stubSource } from './stub-loader.mjs';

const RUNNER = /\b(jest|vitest)\b/;
const CONFIG_FLAG = /\s(?:--config(?:=|\s+)|-c\s+)('[^']*'|"[^"]*"|\S+)/;
const DEFAULTS = {
  jest: ['jest.config.js', 'jest.config.cjs', 'jest.config.mjs', 'jest.config.json', 'jest.config.ts', 'jest.config.mts', 'jest.config.cts'],
  vitest: ['vitest.config.ts', 'vitest.config.mts', 'vitest.config.cts', 'vitest.config.js', 'vitest.config.mjs', 'vitest.config.cjs',
    'vite.config.ts', 'vite.config.mts', 'vite.config.cts', 'vite.config.js', 'vite.config.mjs', 'vite.config.cjs'],
};
/** A shell word: the string as is when it is safe, else single-quoted. */
export const shq = s => (/^[\w@%+=:,./-]+$/.test(s) ? s : `'${s.replaceAll("'", "'\\''")}'`);
const unquote = s => s.replace(/^(['"])(.*)\1$/, '$2');

/** The runner a test command starts with its own module system: 'jest', 'vitest' or null. */
export const ownRunner = cmd => RUNNER.exec(String(cmd))?.[1] ?? null;

/**
 * The user config the runner would read: the --config / -c file of the command (taken out of it), else the first default file in the repo, else (jest) the
 * package.json with a `jest` key. -> {cmd, config: absolute path | null, pkg: absolute package.json | null} or {error}.
 */
export function userConfigOf({ repo, cmd, runner }) {
  const m = CONFIG_FLAG.exec(cmd);
  let config = null;
  if (m) {
    config = resolve(repo, unquote(m[1]));
    cmd = cmd.slice(0, m.index) + cmd.slice(m.index + m[0].length);
    if (!existsSync(config)) return { error: `the ${runner} config ${m[1]} does not exist` };
  } else {
    config = DEFAULTS[runner].map(n => join(repo, n)).find(f => existsSync(f)) ?? null;
  }
  if (runner === 'jest' && config && /\.[mc]?ts$/.test(config)) return { error: `the jest config ${config.slice(repo.length + 1)} is TypeScript, which the generated config cannot load without ts-node` };
  let pkg = null;
  if (!config && runner === 'jest' && existsSync(join(repo, 'package.json'))) {
    try { if (JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8')).jest) pkg = join(repo, 'package.json'); } catch { /* not JSON: no jest key */ }
  }
  return { cmd, config, pkg };
}

/** The CommonJS stub of a module (jest): `__esModule` for Babel's interop, then one stub per name and a default export, each throwing TQ_STUB. */
export function cjsStubSource(file, { names }) {
  const unique = [...new Set(names.filter(n => n !== 'default'))];
  const esm = stubSource(file, { names: [] }).split('\n').slice(0, 3); // FILE, fail and stub, shared with the ES module stub
  return ['"use strict";', ...esm, 'Object.defineProperty(exports, "__esModule", { value: true });',
    ...unique.map(n => `exports[${JSON.stringify(n)}] = stub(${JSON.stringify(n)});`), 'exports.default = stub("default");', ''].join('\n');
}

const repoFiles = repo => execFileSync('git', ['-C', repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\0').filter(Boolean);

/** Writes one stub per repo source file (tracked or untracked, not ignored) under dir/stubs; kind 'cjs' (jest) or 'esm' (vitest). -> {abs source: abs stub} */
export function stubMap({ repo, dir, kind }) {
  const out = {};
  mkdirSync(join(dir, 'stubs')); // dir: a fresh temp folder of this run
  for (const rel of repoFiles(repo)) {
    const file = join(repo, rel);
    if (!shouldStub(file, { root: repo }) || !existsSync(file)) continue;
    const stub = join(dir, 'stubs', `${Object.keys(out).length}.${kind === 'cjs' ? 'cjs' : 'mjs'}`);
    const names = namesOf(file);
    writeFileSync(stub, kind === 'cjs' ? cjsStubSource(file, { names }) : stubSource(file, { names }));
    out[file] = stub;
  }
  return out;
}

const REL = '/^\\.\\.?(\\/|$)/';

function jestFiles({ repo, dir, user, map }) {
  const resolver = join(dir, 'jest.tq.resolver.cjs'), config = join(dir, 'jest.tq.config.cjs');
  writeFileSync(resolver, [
    '"use strict";',
    `const MAP = ${JSON.stringify(map)};`,
    `const REL = ${REL};`,
    'let user;',
    '// the user config\'s own resolver (set by jest.tq.config.cjs before the workers start), else jest\'s default one',
    'module.exports = (path, options) => {',
    '  if (user === undefined) { const u = process.env.TQ_JEST_USER_RESOLVER ? require(process.env.TQ_JEST_USER_RESOLVER) : null; user = u && (typeof u === "function" ? u : u.sync) || null; }',
    '  const r = user ? user(path, options) : options.defaultResolver(path, options);',
    '  return REL.test(path) && Object.prototype.hasOwnProperty.call(MAP, r) ? MAP[r] : r;',
    '};',
    '',
  ].join('\n'));
  writeFileSync(config, [
    '"use strict";',
    'const { readFileSync } = require("node:fs");',
    'const { dirname, resolve } = require("node:path");',
    'const { pathToFileURL } = require("node:url");',
    `const USER = ${JSON.stringify(user.config)}, PKG = ${JSON.stringify(user.pkg)}, ROOT = ${JSON.stringify(repo)}, RESOLVER = ${JSON.stringify(resolver)};`,
    'module.exports = async () => {',
    '  let c = {};',
    '  if (USER && USER.endsWith(".json")) c = JSON.parse(readFileSync(USER, "utf8"));',
    '  else if (USER) { const m = await import(pathToFileURL(USER).href); c = m.default ?? m; }',
    '  else if (PKG) c = JSON.parse(readFileSync(PKG, "utf8")).jest;',
    '  if (typeof c === "function") c = await c();',
    '  const base = USER ? dirname(USER) : PKG ? dirname(PKG) : ROOT;',
    '  const rootDir = c.rootDir ? resolve(base, c.rootDir) : base;',
    '  if (c.resolver) process.env.TQ_JEST_USER_RESOLVER = require.resolve(String(c.resolver).replace("<rootDir>", rootDir), { paths: [rootDir] });',
    '  return { ...c, rootDir, resolver: RESOLVER };',
    '};',
    '',
  ].join('\n'));
  return config;
}

function vitestFiles({ repo, dir, user, map }) {
  const config = join(dir, 'vitest.tq.config.mjs');
  writeFileSync(config, [
    user.config ? `import userConfig from ${JSON.stringify(pathToFileURL(user.config).href)};` : 'const userConfig = {};',
    `const MAP = ${JSON.stringify(map)};`,
    `const REL = ${REL};`,
    `const ROOT = ${JSON.stringify(repo)};`,
    'const tqStub = {',
    '  name: "tq-stub",',
    '  enforce: "pre",',
    '  async resolveId(source, importer, options) {',
    '    if (!REL.test(source) || !importer) return null;',
    '    const r = await this.resolve(source, importer, { ...options, skipSelf: true });',
    '    const file = r && !r.external ? r.id.split("?")[0] : null;',
    '    return file && Object.hasOwn(MAP, file) ? MAP[file] : null;',
    '  },',
    '};',
    'export default async env => {',
    '  const c = (typeof userConfig === "function" ? await userConfig(env) : await userConfig) ?? {};',
    '  return { ...c, root: c.root ?? ROOT, plugins: [tqStub, ...(c.plugins ?? [])] };',
    '};',
    '',
  ].join('\n'));
  return config;
}

/** repo: the real repo path; cmd: the test command; dir: an empty temp folder outside the repo. -> {cmd} (the command with the generated --config) or {error}. */
export function runnerSetup({ repo, cmd, dir }) {
  const runner = ownRunner(cmd);
  if (!runner) return { error: 'the command runs neither jest nor vitest' };
  const user = userConfigOf({ repo, cmd, runner });
  if (user.error) return { error: user.error };
  const map = stubMap({ repo, dir, kind: runner === 'jest' ? 'cjs' : 'esm' });
  const config = (runner === 'jest' ? jestFiles : vitestFiles)({ repo, dir, user, map });
  return { cmd: `${user.cmd} --config ${shq(config)}` };
}
