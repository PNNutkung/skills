// The facts of a branch (ADR 0041 A8, A9, A17): one folder for each branch in a cache outside git, shared by all worktrees of the repo.
//   parts/<part>.<rev>.json   one file for each save, made only when it is not there yet: 2 sessions never overwrite each other, and no lock can stay behind
//   facts.json, facts.md      all parts together, written by code for the reader; the gates read parts/
import { createHash } from 'node:crypto';
import { linkSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { currentBranch, defaultBranch, forkPoint, git, hasRef, repoRoot, tryGit } from '../wiki/repo.mjs';
import { NEEDS, PARTS, refsOf, renderMarkdown } from './format.mjs';
import { fileOf } from './refs.mjs';

export { currentBranch, repoRoot };
export const SKIP = 'skip';
const NAME_MAX = 200; // bytes; a file system takes 255 for one name
const DEFAULT_NAMES = ['main', 'master', 'develop', 'trunk'];
const DELETED = '0'.repeat(40); // git writes it for a file that is not there
const sha = (text, length) => createHash('sha256').update(text).digest('hex').slice(0, length);

/** The default branch, or null when nobody knows it. In a repo with no commits, the branch it starts on. */
export function mainBranch(root) {
  if (tryGit(root, ['rev-list', '-n', '1', '--all'])) return defaultBranch(root);
  const now = currentBranch(root);
  return DEFAULT_NAMES.includes(now) || now === tryGit(root, ['config', '--get', 'init.defaultBranch']) ? now : null;
}

/** ~/.cache/gather-facts/<repo>-<hash>/<branch>, or under $XDG_CACHE_HOME. The hash is of the git folder that all worktrees share. */
export function branchDir(root, branch, env = process.env) {
  const common = realpathSync(resolve(root, git(root, ['rev-parse', '--git-common-dir']).trim()));
  const repo = basename(common) === '.git' ? basename(dirname(common)) : basename(common);
  const name = encodeURIComponent(branch);
  return join(env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'gather-facts', `${encodeURIComponent(repo).slice(0, NAME_MAX)}-${sha(common, 12)}`, name.length > NAME_MAX ? `${name.slice(0, NAME_MAX)}-${sha(branch, 12)}` : name);
}
export const factsFile = dir => join(dir, 'facts.md');

const partFile = (dir, part, rev) => join(dir, 'parts', `${part}.${rev}.json`);
/** The revs of each part on disk, newest first: { <part>: [rev] }. */
function revsOf(dir) {
  let names;
  try { names = readdirSync(join(dir, 'parts')); } catch { return {}; }
  const revs = {};
  for (const [, part, rev] of names.map(n => /^(\w+)\.(\d+)\.json$/.exec(n)).filter(Boolean)) (revs[part] ??= []).push(Number(rev));
  for (const list of Object.values(revs)) list.sort((a, b) => b - a);
  return revs;
}
/** The newest save of each part: { <part>: { rev, savedAt, base, cited, body } }, and skip. A file that a full disk damaged counts as not there. */
export function readParts(dir, revs = revsOf(dir)) {
  const read = (part, rev) => { try { return { rev, ...JSON.parse(readFileSync(partFile(dir, part, rev), 'utf8')) }; } catch { return null; } };
  return Object.fromEntries(Object.entries(revs).map(([part, list]) => [part, list.reduce((found, rev) => found ?? read(part, rev), null)]).filter(([, saved]) => saved));
}

const writeWhole = (file, text) => { const tmp = `${file}.${process.pid}.tmp`; writeFileSync(tmp, text, { mode: 0o600 }); renameSync(tmp, file); };
/** Save a part on top of rev. false: another session saved it first, and nothing is written. */
export function writePart(dir, part, rev, record, branch) {
  mkdirSync(join(dir, 'parts'), { recursive: true, mode: 0o700 });
  const revs = revsOf(dir);
  if ((readParts(dir, revs)[part]?.rev ?? 0) !== rev) return false;
  const file = partFile(dir, part, (revs[part]?.[0] ?? 0) + 1), tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(record), { mode: 0o600 });
  try { linkSync(tmp, file); } catch (e) { if (e.code === 'EEXIST') return false; throw e; } finally { unlinkSync(tmp); }
  // for the reader: written again when another session saved a part in the meantime, so the last text has all parts
  for (let seen = null, now = readParts(dir); JSON.stringify(now) !== seen; now = readParts(dir)) {
    const { [SKIP]: skipped, ...parts } = now;
    const facts = { branch, parts, skip: skipped?.body ?? null };
    writeWhole(join(dir, 'facts.json'), `${JSON.stringify(facts, null, 2)}\n`);
    writeWhole(factsFile(dir), renderMarkdown(facts));
    seen = JSON.stringify(now);
  }
  return true;
}

/** The files that the commits of this branch changed: commits that no default branch has, here or on the remote. The repo has a default branch. */
export function ownFiles(root) {
  if (!hasRef(root, 'HEAD')) return []; // an orphan branch before its first commit
  const mains = ['origin/HEAD', `origin/${mainBranch(root)}`, mainBranch(root)].filter(ref => hasRef(root, ref));
  return [...new Set(git(root, ['log', '--no-merges', '--format=', '--name-only', '--no-renames', '-z', 'HEAD', '--not', ...mains]).split('\0').filter(Boolean))];
}

/** The commit where the branch left the default branch, or null. */
const baseCommit = root => (hasRef(root, 'HEAD') ? forkPoint(root) : null);
/** { base, cited }: that commit, and the content that each cited file has there ('' when it is not there). */
export function baseOf(root, files, base = baseCommit(root)) {
  const cited = Object.fromEntries(files.map(f => [f, '']));
  if (base && files.length) for (const l of git(root, ['ls-tree', '-z', '--full-tree', base, '--', ...files]).split('\0').filter(Boolean)) { const [meta, path] = l.split('\t'); cited[path] = meta.split(' ')[2]; }
  return { base, cited };
}
export const citedFiles = body => [...new Set(refsOf(body).map(r => fileOf(r.at)))];

/** The cited files of a part that the default branch changed since the save. The own edits of the branch do not count. */
export function staleFiles(root, saved, base = baseCommit(root)) {
  if (base === saved.base) return [];
  const { cited } = baseOf(root, Object.keys(saved.cited), base);
  const changed = Object.keys(cited).filter(f => cited[f] !== saved.cited[f]);
  if (!changed.length || !base) return changed;
  // the branch itself made this content, and a squash merge took it into the default branch
  const own = new Set(git(root, ['log', '--no-merges', '--format=', '--raw', '--no-abbrev', '--no-renames', `${base}..HEAD`, '--', ...changed]).split('\n').map(l => l.split(' ')[3]));
  return changed.filter(f => !own.has(cited[f] || DELETED));
}

/**
 * The facts of a branch: { state, kinds, missing, stale, skip, revs, file, verify }.
 * state: none, incomplete, stale, skipped or ok, for the parts that product code needs; verify: none, skipped or ok, for the verify part.
 */
export function state(root, branch, env = process.env) {
  const dir = branchDir(root, branch, env), { [SKIP]: skipped, ...parts } = readParts(dir);
  const needs = NEEDS[parts.common?.body.kind] ?? ['common'], begun = PARTS.some(p => p !== 'verify' && parts[p]); // verify alone says nothing about the code
  const missing = needs.filter(p => !parts[p]);
  const there = PARTS.filter(p => parts[p]), base = there.length ? baseCommit(root) : null;
  const stale = there.flatMap(part => staleFiles(root, parts[part], base).map(file => ({ part, file })));
  const facts = !begun ? 'none' : missing.length ? 'incomplete' : stale.some(s => needs.includes(s.part)) ? 'stale' : 'ok';
  return {
    state: facts !== 'ok' && skipped ? 'skipped' : facts,
    kinds: [...(parts.common ? [parts.common.body.kind] : []), ...(parts.verify ? ['verify'] : [])],
    missing, stale, skip: skipped?.body ?? null, revs: Object.fromEntries(PARTS.map(p => [p, parts[p]?.rev ?? 0])), file: factsFile(dir),
    verify: skipped && !parts.verify ? 'skipped' : parts.verify ? 'ok' : 'none',
  };
}
