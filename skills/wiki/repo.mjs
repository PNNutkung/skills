// Git and files for the wiki (ADR 0038): the pages, the note of a branch, and the hashes that tell if a page or a note is old.
// A hash is made from the content of files, not from a commit: a squash merge removes the commits of a branch from the default branch.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { globMatch, parsePage } from './format.mjs';
import { WIKI, kindOf } from './lint.mjs';

const DEFAULT_REFS = ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master'];

export const git = (root, args, { env = process.env, input = '' } = {}) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', env, input, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
export const tryGit = (root, args) => { try { return git(root, args).trim(); } catch { return null; } };
const nul = text => text.split('\0').filter(Boolean);
const digest = files => createHash('sha256').update(files.map(f => `${f.path} ${f.sha}\n`).sort().join('')).digest('hex').slice(0, 12);

/** The root of the git repo that holds dir, or null; no git process, because a hook asks this on every command. */
export function repoRoot(dir) {
  let d = resolve(dir);
  try { d = realpathSync(d); } catch { /* a folder that is not there has a parent that can be */ }
  while (!existsSync(join(d, '.git'))) {
    if (dirname(d) === d) return null;
    d = dirname(d);
  }
  return d;
}
/** The root of the repo of dir when it has a wiki, or null. */
export function findWiki(dir) {
  const root = repoRoot(dir);
  return root && existsSync(join(root, WIKI)) ? root : null;
}

export const currentBranch = root => tryGit(root, ['symbolic-ref', '--short', '-q', 'HEAD']);
export const hasRef = (root, ref) => tryGit(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) !== null;
export const defaultRef = root => DEFAULT_REFS.find(ref => hasRef(root, ref)) ?? null;
/** main, master ... : the name of the default branch, or null. */
export function defaultBranch(root) {
  const ref = defaultRef(root);
  return ref === 'origin/HEAD' ? tryGit(root, ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])?.replace(/^origin\//, '') ?? null : ref && basename(ref);
}

/** The commit where tip left base (the default branch when base is not given); the empty tree when they share nothing. */
export function forkPoint(root, tip = 'HEAD', base = defaultRef(root)) {
  return (base && tryGit(root, ['merge-base', base, tip])) || git(root, ['hash-object', '-t', 'tree', '--stdin']).trim();
}

/** The files on disk as a git tree, new files too; the index of the user is not touched. */
export function diskTree(root) {
  const dir = mkdtempSync(join(tmpdir(), 'wiki-index-'));
  try {
    const index = join(dir, 'index'), own = resolve(root, git(root, ['rev-parse', '--git-path', 'index']).trim());
    if (existsSync(own)) {
      copyFileSync(own, index);
      // git reads again each file that is as new as the index; a copy with a new time would hide an edit of the same second and size
      const seconds = Math.floor(statSync(own).mtimeMs / 1000);
      utimesSync(index, seconds, seconds);
    }
    const env = { ...process.env, GIT_INDEX_FILE: index };
    git(root, ['add', '-A'], { env });
    return git(root, ['write-tree'], { env }).trim();
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

/** The files that differ between two trees: [{ path, sha }], sha of the second one (zeros: deleted). */
export function changes(root, from, to) {
  const words = nul(git(root, ['diff-tree', '-r', '-z', '--raw', '--no-renames', from, to]));
  return words.flatMap((w, i) => (i % 2 ? [{ path: w, sha: words[i - 1].split(' ')[3] }] : []));
}
export const filesOf = (root, tree) => nul(git(root, ['ls-tree', '-r', '-z', '--full-tree', tree])).map(l => { const [meta, path] = l.split('\t'); return { path, sha: meta.split(' ')[2] }; });

const NOT_PRODUCT = /^(?:README|CHANGELOG|LICEN[CS]E|AGENTS\.md$|CLAUDE\.md$)/i;
/** Product code: each file outside docs/ that is not a README, CHANGELOG, LICENSE, AGENTS.md or CLAUDE.md. */
export const isProduct = path => !path.startsWith('docs/') && !NOT_PRODUCT.test(basename(path));

const productOf = (root, base, tree) => changes(root, base, tree).filter(f => isProduct(f.path));
/** The hash of the product files that the branch changed. */
export const codeHash = (root, base, tree) => digest(productOf(root, base, tree));

/** What the covers of a page name now: { count, hash }; files from filesOf. */
export function coverHash(files, covers) {
  const mine = files.filter(f => !f.path.startsWith(`${WIKI}/`) && covers.some(g => globMatch(g, f.path)));
  return { count: mine.length, hash: digest(mine) };
}
export const coversOf = data => [data.covers ?? []].flat();

// ---------------------------------------------------------------- pages
const mdIn = (root, dir) => { try { return readdirSync(join(root, dir)).filter(n => n.endsWith('.md')).sort().map(n => `${dir}/${n}`); } catch { return []; } };
const read = (root, file) => { const text = readFileSync(join(root, file), 'utf8'); return { file, kind: kindOf(file), text, ...parsePage(text) }; };
/** Every Markdown file of the wiki on disk: [{ file, kind, text, data, body, bodyLine }]. */
export const readWiki = root => [WIKI, `${WIKI}/experiments`, `${WIKI}/log`].flatMap(d => mdIn(root, d)).map(f => read(root, f));

/** The experiment pages, newest first, of one skill when it is given. */
export const experiments = (root, skill) => mdIn(root, `${WIKI}/experiments`).map(f => read(root, f))
  .map(({ file, data }) => ({ ...data, costUsd: Number(data.costUsd), file }))
  .filter(e => !skill || e.skill === skill)
  .sort((a, b) => (a.date === b.date ? (a.file < b.file ? -1 : 1) : a.date > b.date ? -1 : 1));

// ---------------------------------------------------------------- the note of a branch
/** The note of a branch in a commit, or on disk with no commit: { file, text, data, body } or null. A note that the base has is of older, merged work. */
export function findNote(root, branch, base, commit) {
  const inTree = tree => (tree ? nul(git(root, ['ls-tree', '-z', '--name-only', '--full-tree', tree, `${WIKI}/log/`])).filter(f => f.endsWith('.md')) : mdIn(root, `${WIKI}/log`));
  const old = new Set(inTree(base));
  for (const file of inTree(commit).filter(f => !old.has(f)).reverse()) {
    const text = commit ? git(root, ['show', `${commit}:${file}`]) : readFileSync(join(root, file), 'utf8');
    const page = parsePage(text);
    if (page.data.branch === branch) return { file, text, ...page };
  }
  return null;
}

/** { file, state, fresh, committed } of the note on disk, or null. fresh: no product file changed after it. */
export function noteState(root, { branch = currentBranch(root) } = {}) {
  const base = forkPoint(root), note = branch && findNote(root, branch, base);
  if (!note) return null;
  const hashes = [diskTree(root), ...(hasRef(root, 'HEAD') ? ['HEAD'] : [])].map(tree => codeHash(root, base, tree));
  return { file: note.file, state: note.data.state, fresh: hashes.includes(note.data.code), committed: tryGit(root, ['show', `HEAD:${note.file}`]) === note.text.trim() };
}

/**
 * May this branch be pushed? null: yes. Else why not: 'missing' (no note), 'uncommitted' (the note is on disk only) or 'old' (product code is newer).
 * branch null: the one that is checked out. The default branch, a tag, a detached HEAD and a push with only docs are fine.
 */
export function pushProblem(root, branch = null) {
  const current = currentBranch(root), name = branch ?? current;
  if (!name || name === defaultBranch(root)) return null;
  const tip = `refs/heads/${name}`;
  if (!hasRef(root, tip)) return null;
  const base = forkPoint(root, tip);
  if (!productOf(root, base, tip).length) return null;
  const disk = name === current ? codeHash(root, base, diskTree(root)) : null;
  const isFresh = note => [codeHash(root, base, tip), disk].includes(note.data.code);
  const pushed = findNote(root, name, base, tip);
  if (pushed && isFresh(pushed)) return null;
  const onDisk = name === current && findNote(root, name, base);
  if (onDisk && isFresh(onDisk)) return 'uncommitted';
  return pushed || onDisk ? 'old' : 'missing';
}

/** The wiki files of each commit that no remote has: [{ file, text, commit }]. branch null: the one that is checked out. */
export function unpushedWiki(root, branch = null) {
  const commits = git(root, ['rev-list', branch ?? 'HEAD', '--full-history', '--not', '--remotes', '--', WIKI]).split('\n').filter(Boolean);
  return commits.flatMap(c => [...new Set(nul(git(root, ['diff-tree', '--root', '-m', '-r', '-z', '--no-commit-id', '--name-only', '--no-renames', '--diff-filter=d', c, '--', WIKI])))]
    .map(file => ({ file, text: git(root, ['show', `${c}:${file}`]), commit: c.slice(0, 9) })));
}
