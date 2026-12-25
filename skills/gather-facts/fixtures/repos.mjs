// Temp git repos for the gather-facts tests (ADR 0041): main with src/a.js, src/b.js and an ADR, and a branch feat/x on it.
import { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { main } from '../facts.mjs';

export const TMP = realpathSync(mkdtempSync(join(tmpdir(), 'gather facts ')));
after(() => rmSync(TMP, { recursive: true, force: true }));
export const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
export const put = (root, file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
export const get = file => readFileSync(file, 'utf8');
export const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-qm', message); };
let count = 0;
export const fresh = name => join(TMP, `${name} ${++count}`);
export const env = { PATH: process.env.PATH, HOME: TMP, XDG_CACHE_HOME: join(TMP, 'cache') };

/** An empty repo on the branch `on`; maintenance off: git gc in the background changes .git while a test copies it. */
export function init(on = 'main') {
  const root = fresh('repo');
  git(TMP, 'init', '-q', '-b', on, root);
  appendFileSync(join(root, '.git/config'), '[user]\n\tname = Dev\n\temail = dev@example.com\n[commit]\n\tgpgsign = false\n[maintenance]\n\tauto = false\n');
  return root;
}
const MAIN = init();
put(MAIN, 'src/a.js', 'export const a = 1;\nexport function add(x, y) { return x + y; }\n');
put(MAIN, 'src/b.js', "import { add } from './a.js';\nadd(process.argv[2], 1);\nif (process.env.DEMO_ENABLED) add(1, 2);\n");
put(MAIN, 'docs/adr/0001-add.md', '# 1. Add\n\nWe add numbers with add().\n');
put(MAIN, 'README.md', '# Demo\n\nONLY_IN_README\n');
commit(MAIN, 'base');
const copy = from => { const root = fresh('repo'); cpSync(from, root, { recursive: true }); return root; };
/** A repo on main. */
export const onMain = () => copy(MAIN);
/** A repo on feat/x, with no commit of its own. */
export const feature = () => { const root = onMain(); git(root, 'checkout', '-qb', 'feat/x'); return root; };
/** Another person changes a file on main, and the branch takes it in. */
export function mergeMain(root, file, text) {
  git(root, 'stash', '-qu');
  git(root, 'checkout', '-q', 'main'); put(root, file, text); commit(root, `change ${file}`); git(root, 'checkout', '-q', '-');
  git(root, 'merge', '-q', '--no-edit', 'main');
}

export const REF = { at: 'src/a.js:2', quote: 'function add', why: 'adds 2 numbers' };
export const ADR = { at: 'docs/adr/0001-add.md:3', quote: 'We add numbers', why: 'the way to add' };
export const NONE = { none: true, searched: ['sum', 'plus'] };
export const COMMON = { kind: 'feature', goal: 'Add 3 numbers', code: [REF], reuse: [REF], decisions: [ADR], unknowns: ['the largest number'] };
export const BUG = { reproduce: { command: 'node src/b.js 1', output: '11' }, cause: { text: 'the argument is a text', refs: [{ at: 'src/b.js:2', quote: 'process.argv[2]', why: 'no Number()' }] } };
export const SECURITY = { entry: [{ at: 'src/b.js:2', quote: 'process.argv[2]', why: 'the user types it' }], same: NONE };
export const VERIFY = { envs: [{ name: 'local', probe: 'node --version' }], flags: ['DEMO_ENABLED'], commands: ['node src/b.js 1'] };

export const run = (root, argv, more = {}) => main(argv, { cwd: root, env: { ...env, ...more } });
export const ok = async (root, ...argv) => { const r = await run(root, argv); assert.equal(r.code, 0, `${argv}: ${JSON.stringify(r.out)}`); return r.out; };
export const refused = async (root, argv, code = 1) => { const r = await run(root, argv); assert.equal(r.code, code, JSON.stringify(r.out)); assert.equal(r.out.ok, false); return r.out.errors.join('\n'); };
export const body = value => { const file = `${fresh('body')}.json`; writeFileSync(file, typeof value === 'string' ? value : JSON.stringify(value)); return file; };
export const save = (part, value, rev = 0) => ['save', '--part', part, '--body', body(value), '--rev', String(rev)];
