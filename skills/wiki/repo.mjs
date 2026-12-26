// Git and files for the wiki (ADR 0038): the pages, the note of a branch, and the hashes that tell if a page or a note is old.
// A hash is made from the content of files, not from a commit: a squash merge removes the commits of a branch from the default branch.
// A list of files is [{ path, sha }], sha the git name of the content. Nothing here writes to .git.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync, readlinkSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { GENERATED, globMatch, parsePage } from './format.mjs';
import { WIKI, kindOf } from './lint.mjs';
import { ALL, TAGS } from './pushes.mjs';

export const CONFIG = 'skills.wiki';
// a repo with none of these has no default branch that we know: then no push is refused
const DEFAULT_REFS = ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master', 'origin/develop', 'origin/trunk', 'develop', 'trunk'];

const gitBytes = (root, args, input = '') => execFileSync('git', ['-C', root, '-c', 'core.quotePath=false', '-c', 'core.safecrlf=false', ...args], { input, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: Infinity });
export const git = (root, args, input) => gitBytes(root, args, input).toString('utf8');
export const tryGit = (root, args) => { try { return git(root, args).trim(); } catch { return null; } };
const linesOf = text => text.split('\n').filter(Boolean);
// a path with a line break cannot go to git hash-object --stdin-paths, so no list has it
const nul = text => text.split('\0').filter(p => p && !p.includes('\n'));
const digest = files => createHash('sha256').update(files.map(f => `${f.path} ${f.sha}\n`).sort().join('')).digest('hex').slice(0, 12);

// ---------------------------------------------------------------- the repo
/** The root of the git repo that holds dir (read from the folder `from`), or null; no git process, because a hook asks this for each push. */
export function repoRoot(dir, from = '.') {
  let d = resolve(from, dir.replace(/^~(?=\/|$)/, homedir()));
  try { d = realpathSync(d); } catch { /* a folder that is not there has a parent that can be */ }
  while (!existsSync(join(d, '.git'))) {
    if (dirname(d) === d) return null;
    d = dirname(d);
  }
  return d;
}
const readOr = file => { try { return readFileSync(file, 'utf8'); } catch { return ''; } };
export const isDeclined = root => tryGit(root, ['config', '--local', '--get', CONFIG]) === 'declined';
/** The root of the repo of dir when `init` made its wiki and the user did not decline it on this clone, or null. A docs/wiki/ made by others is not ours. */
export function findWiki(dir, from) {
  const root = repoRoot(dir, from);
  return root && readOr(join(root, WIKI, 'index.md')).includes(GENERATED) && !isDeclined(root) ? root : null;
}
/** findWiki for a folder of a shell line: null is the folder of the session; with a variable in it nobody can read it here. */
export const wikiOfLine = (dir, session) => (dir?.includes('$') ? null : findWiki(dir ?? '.', session));

export const currentBranch = root => tryGit(root, ['symbolic-ref', '--short', '-q', 'HEAD']);
export const hasRef = (root, ref) => tryGit(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) !== null;
const defaultRef = root => DEFAULT_REFS.find(ref => hasRef(root, ref)) ?? null;
/** main, master ... : the name of the default branch, or null. */
export function defaultBranch(root) {
  const ref = defaultRef(root);
  return ref === 'origin/HEAD' ? git(root, ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD']).trim().replace(/^origin\//, '') : ref && basename(ref);
}

// ---------------------------------------------------------------- lists of files
/** The files of a commit, with their git mode; none for null. */
export const filesOf = (root, commit) => (commit ? nul(git(root, ['ls-tree', '-r', '-z', '--full-tree', commit])).map(l => { const [meta, path] = l.split('\t'); const [mode, , sha] = meta.split(' '); return { path, sha, mode }; }) : []);

const FILE_MAX = 50_000_000; // bytes; to read more takes longer than a hook may run
/** The files on disk that git sees: tracked, and new ones that are not ignored. A changed file over FILE_MAX counts as not changed, a new one as not there. */
export function diskFiles(root) {
  const files = new Map(nul(git(root, ['ls-files', '-s', '-z'])).map(l => { const [meta, path] = l.split('\t'); return [path, meta.split(' ')[1]]; }));
  const plain = [];
  for (const path of new Set(nul(git(root, ['ls-files', '-m', '-o', '--exclude-standard', '-z'])))) {
    let stat = null;
    try { stat = lstatSync(join(root, path)); } catch { files.delete(path); }
    if (stat?.isSymbolicLink()) files.set(path, git(root, ['hash-object', '--stdin'], readlinkSync(join(root, path))).trim());
    else if (stat?.isFile() && stat.size <= FILE_MAX) plain.push(path); // a folder is a repo in the repo: it keeps the commit of the index, or stays out
  }
  if (plain.length) linesOf(git(root, ['hash-object', '--stdin-paths'], `${plain.map(p => (p.startsWith('"') ? JSON.stringify(p) : p)).join('\n')}\n`)).forEach((sha, i) => files.set(plain[i], sha));
  return [...files].map(([path, sha]) => ({ path, sha }));
}

/** The files that differ between two lists, with the sha of the second one ('' when it is gone). */
export function changes(from, to) {
  const old = new Map(from.map(f => [f.path, f.sha])), now = new Set(to.map(f => f.path));
  return [...to.filter(f => old.get(f.path) !== f.sha), ...from.filter(f => !now.has(f.path)).map(f => ({ path: f.path, sha: '' }))];
}

/** The commit where tip left base (the default branch when base is not given), or null when git knows none. */
export function forkPoint(root, tip = 'HEAD', base = defaultRef(root)) {
  return base && (tryGit(root, ['merge-base', base, tip]) || null);
}

const NOT_PRODUCT = /^(?:README|CHANGELOG|LICEN[CS]E|AGENTS\.md$|CLAUDE\.md$)/i;
/** Product code: each file outside docs/ that is not a README, CHANGELOG, LICENSE, AGENTS.md or CLAUDE.md. */
export const isProduct = path => !path.startsWith('docs/') && !NOT_PRODUCT.test(basename(path));
/** The hash of the product files that differ between two lists. */
export const codeHash = (from, to) => digest(changes(from, to).filter(f => isProduct(f.path)));

/** What the covers of a page name now: { count, hash }. */
export function coverHash(files, covers) {
  const mine = files.filter(f => !f.path.startsWith(`${WIKI}/`) && covers.some(g => globMatch(g, f.path)));
  return { count: mine.length, hash: digest(mine) };
}
export const coversOf = data => [data.covers ?? []].flat();

// ---------------------------------------------------------------- pages
/** Every file under docs/wiki on disk: [{ file, text }]; a file that cannot be read has no text. */
export const wikiFiles = root => readdirSync(join(root, WIKI), { recursive: true, withFileTypes: true }).filter(e => !e.isDirectory())
  .map(e => join(e.parentPath, e.name).slice(root.length + 1)).sort().map(file => ({ file, text: readOr(join(root, file)) }));
/** The Markdown files that have a place in the wiki: [{ file, kind, text, data, body, bodyLine }]. */
export const readWiki = root => wikiFiles(root).filter(f => kindOf(f.file)).map(f => ({ ...f, kind: kindOf(f.file), ...parsePage(f.text) }));

/** The experiment pages, newest first, of one skill when it is given. */
export const experiments = (root, skill) => readWiki(root).filter(p => p.kind === 'experiment' && (!skill || p.data.skill === skill))
  .map(({ file, data }) => ({ ...data, costUsd: Number(data.costUsd), file }))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

// ---------------------------------------------------------------- the note of a branch
/** The note of a branch in one of the lists of files, or null; a note that the base has is of older, merged work. text: file -> its text. */
function pickNote(files, base, branch, text) {
  const old = new Set(base.map(f => f.path));
  for (const path of files.map(f => f.path).filter(p => kindOf(p) === 'note' && !old.has(p)).sort().reverse()) {
    const page = { file: path, text: text(path), ...parsePage(text(path)) };
    if (page.data.branch === branch) return page;
  }
  return null;
}
/** The note of a branch on disk: { file, text, data, body } or null. */
export const findNote = (root, branch, base = filesOf(root, forkPoint(root))) => pickNote(wikiFiles(root).map(f => ({ path: f.file })), base, branch, file => readOr(join(root, file)));

/** The files under docs/wiki that differ from the last commit. */
export const uncommitted = root => changes(hasRef(root, 'HEAD') ? filesOf(root, 'HEAD') : [], diskFiles(root)).map(f => f.path).filter(p => p.startsWith(`${WIKI}/`)).sort();

/** { file, state, fresh, committed } of the note on disk, or null. fresh: no product file changed after it. */
export function noteState(root, { branch = currentBranch(root) } = {}) {
  const base = filesOf(root, forkPoint(root)), note = branch && findNote(root, branch, base);
  if (!note) return null;
  const lists = [diskFiles(root), hasRef(root, 'HEAD') ? filesOf(root, 'HEAD') : []];
  return { file: note.file, state: note.data.state, fresh: lists.some(l => codeHash(base, l) === note.data.code), committed: !uncommitted(root).includes(note.file) };
}

// ---------------------------------------------------------------- what a push sends
/** rev -> [{ name, tip }]: the branches, the tags (name null) or the commit that a push of rev sends; [] for a name that git does not know. */
function tipsOf(root, rev) {
  if (rev === ALL) return linesOf(git(root, ['for-each-ref', '--format=%(refname:short)', 'refs/heads/'])).map(name => ({ name, tip: `refs/heads/${name}` }));
  if (rev === TAGS) return [{ name: null, tip: '--tags' }];
  const current = currentBranch(root), full = rev && (tryGit(root, ['rev-parse', '--symbolic-full-name', '--verify', '--quiet', hasRef(root, `refs/heads/${rev}`) ? `refs/heads/${rev}` : rev]) ?? null);
  if (full?.startsWith('refs/heads/')) return [{ name: full.slice('refs/heads/'.length), tip: full }];
  if (full?.startsWith('refs/tags/')) return [{ name: null, tip: full }];
  if (full || (rev && !hasRef(root, rev))) return []; // a remote branch, or nothing
  return hasRef(root, 'HEAD') ? [{ name: current, tip: rev ?? 'HEAD' }] : [];
}

/** null: this branch can be pushed. Else 'missing' (no note), 'uncommitted' (the note is on disk only) or 'old' (product code is newer). */
function branchProblem(root, { name, tip, base, files }) {
  if (!changes(base, files).some(f => isProduct(f.path))) return null;
  const pushed = pickNote(files, base, name, file => git(root, ['show', `${tip}:${file}`])), code = codeHash(base, files);
  if (pushed?.data.code === code) return null;
  const onDisk = name === currentBranch(root) ? findNote(root, name, base) : null;
  if (!onDisk) return pushed ? 'old' : 'missing';
  const disk = codeHash(base, diskFiles(root));
  if (pushed?.data.code === disk) return null; // the note tells also of files that are not in a commit yet
  return [code, disk].includes(onDisk.data.code) ? 'uncommitted' : 'old';
}

/** Why a push of rev must wait: { name, why }, or null. rev null: what is checked out; ALL: every branch. pages(root, { tip, base, files }): the errors of the wiki pages in tip (branchErrors). */
export function pushProblem(root, rev = null, pages = () => []) {
  const own = defaultBranch(root), from = defaultRef(root), lists = new Map(); // many branches start at the same commit
  const listOf = fork => { if (!lists.has(fork)) lists.set(fork, filesOf(root, fork)); return lists.get(fork); };
  // with no fork there is nothing to compare with: do not stand in the way
  const tips = tipsOf(root, rev).filter(t => t.name && t.name !== own).map(t => ({ ...t, fork: forkPoint(root, t.tip, from) })).filter(t => t.fork)
    .map(t => ({ ...t, base: listOf(t.fork), files: filesOf(root, t.tip) }));
  for (const tip of tips) {
    const why = branchProblem(root, tip);
    if (why) return { name: tip.name, why };
  }
  for (const tip of tips) { // after all notes: with many branches the hook can run out of time here, and the notes count more
    const errors = pages(root, tip);
    if (errors.length) return { name: tip.name, why: 'pages', errors };
  }
  return null;
}

const SUBREPO = '160000'; // the mode of a repo in the repo: its commit is not here, so it has no text
/** The wiki files in the commits that a push of rev sends and no remote has: [{ file, text, commit }]. */
export function unpushedWiki(root, rev = null) {
  const tips = tipsOf(root, rev).map(t => t.tip);
  if (!tips.length) return [];
  const commits = git(root, ['rev-list', '--full-history', ...tips, '--not', '--remotes', '--', WIKI]);
  if (!commits) return [];
  const found = [];
  let commit = null;
  for (const line of linesOf(git(root, ['diff-tree', '--stdin', '--root', '-m', '-r', '--no-renames', '--diff-filter=d', '--', WIKI], commits))) {
    const raw = /^:\S+ (\S+) \S+ (\S+) \w\t(.*)$/.exec(line);
    if (!raw) commit = line;
    else if (raw[1] !== SUBREPO) found.push({ file: raw[3], sha: raw[2], commit: commit.slice(0, 9) });
  }
  const texts = blobs(root, [...new Set(found.map(f => f.sha))]);
  return found.map(({ file, sha, commit: c }) => ({ file, text: texts.get(sha), commit: c }));
}

/** sha -> text of the files of a list */
export const textsOf = (root, files) => blobs(root, [...new Set(files.filter(f => f.sha).map(f => f.sha))]);
/** sha -> text for many blobs, with one git process */
function blobs(root, shas) {
  const out = gitBytes(root, ['cat-file', '--batch=%(objectsize)'], `${shas.join('\n')}\n`), texts = new Map();
  let at = 0;
  for (const sha of shas) { // git answers in the same order: the size, a line end, the text, a line end
    const start = out.indexOf('\n', at) + 1, end = start + Number(out.toString('utf8', at, start));
    texts.set(sha, out.toString('utf8', start, end));
    at = end + 1;
  }
  return texts;
}
