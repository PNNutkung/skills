// The commits of a branch, read from git for the review check (ADR 0034). No text output is parsed but names and shas, so the user's git config changes nothing.
import { execFileSync } from 'node:child_process';

const BASE_REFS = ['origin/HEAD', 'origin/main', 'main', 'master'];
export const BASE_REF_NAMES = BASE_REFS.join(', ');
const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
const NAMES = ['--name-only', '--no-renames', '--ignore-submodules=none', '-z'];
const names = text => text.split('\0').filter(Boolean);
/** the files that differ between two commits; a moved file gives both paths */
export const between = (root, a, b) => names(git(root, ['diff-tree', '-r', ...NAMES, a, b]));

/** the default branch to take the merge base against: origin/HEAD, else origin/main, main or master; null when none exists */
export function baseRef(root) {
  for (const ref of BASE_REFS) {
    try { git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]); return ref; } catch { /* next */ }
  }
  return null;
}

/**
 * The files of a merge that a clean merge does not explain, read from the two parents and their base alone: for a git with no `merge-tree --write-tree`
 * (before 2.38), or one that fails. It can name too many files, never too few: with no base or more than one, each file that differs from a parent.
 */
export function mergeFilesBySides(root, sha, [ours, theirs]) {
  const [fromOurs, fromTheirs] = [ours, theirs].map(p => new Set(between(root, p, sha)));
  let bases = [];
  try { bases = git(root, ['merge-base', '--all', ours, theirs]).split('\n').filter(Boolean); } catch { /* no common history */ }
  if (bases.length !== 1) return [...new Set([...fromOurs, ...fromTheirs])].sort();
  const [byOurs, byTheirs] = [ours, theirs].map(p => new Set(between(root, bases[0], p)));
  const all = new Set([...byOurs, ...byTheirs, ...fromOurs, ...fromTheirs]);
  // a file that one side changed is clean when the merge has that side's version: it differs from the other parent only
  const clean = f => byOurs.has(f) !== byTheirs.has(f) && fromOurs.has(f) === byTheirs.has(f) && fromTheirs.has(f) === byOurs.has(f);
  return [...all].filter(f => !clean(f)).sort();
}

const MERGE_CONFLICT = 1; // the exit code of git merge-tree for a merge with conflicts; its output is the same
/** git's own merge of the parents, redone: { tree, conflicts } */
function redoMerge(root, [ours, theirs]) {
  let out;
  try { out = git(root, ['merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', ours, theirs]); } catch (e) {
    if (e.status !== MERGE_CONFLICT) throw e;
    out = e.stdout;
  }
  const [tree, ...conflicts] = names(out);
  return { tree, conflicts };
}

/** The files changed by hand in a merge commit: each file git could not merge (also when one side was kept whole), and each edit on top of git's merge. */
export function mergeFiles(root, sha, parents) {
  if (parents.length > 2) return between(root, parents[0], sha); // git cannot redo a merge of 3 or more: name all it brought in
  try {
    const { tree, conflicts } = redoMerge(root, parents);
    return [...new Set([...conflicts, ...between(root, tree, sha)])].sort();
  } catch { return mergeFilesBySides(root, sha, parents); }
}

/** The merge commits that these tips hold and base does not: [{ sha, parents, at }]; at: its commit time in ms. */
export function mergesOf(root, tips, base) {
  const lines = git(root, ['log', '--no-show-signature', '--merges', '--format=%H %cI %P', ...tips, `^${base}`]).split('\n').filter(Boolean);
  return lines.map(line => { const [sha, at, ...parents] = line.split(' '); return { sha, parents, at: Date.parse(at) }; });
}

/** The commits on HEAD that are not on base, oldest first: [{ sha, parents, files }]. */
export function branchCommits(root, base) {
  const lines = git(root, ['rev-list', '--reverse', '--topo-order', '--parents', 'HEAD', `^${base}`]).split('\n').filter(Boolean);
  return lines.map(line => {
    const [sha, ...parents] = line.split(' ');
    const files = parents.length > 1 ? mergeFiles(root, sha, parents) : names(git(root, ['diff-tree', '-r', '--root', '--no-commit-id', ...NAMES, sha]));
    return { sha, parents, files };
  });
}
