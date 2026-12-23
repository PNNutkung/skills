// The commits of a branch, read from git for the review check (ADR 0034). No text output is parsed but names and shas, so the user's git config changes nothing.
import { execFileSync } from 'node:child_process';

const BASE_REFS = ['origin/HEAD', 'origin/main', 'main', 'master'];
export const BASE_REF_NAMES = BASE_REFS.join(', ');
const git = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
const NAMES = ['--name-only', '--no-renames', '-z'];
const names = text => text.split('\0').filter(Boolean);
/** the files that differ between two commits; a moved file gives both paths */
const between = (root, a, b) => names(git(root, ['diff-tree', '-r', ...NAMES, a, b]));

/** the default branch to take the merge base against: origin/HEAD, else origin/main, main or master; null when none exists */
export function baseRef(root) {
  for (const ref of BASE_REFS) {
    try { git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]); return ref; } catch { /* next */ }
  }
  return null;
}

/** What a clean merge explains is left out; the rest may be made by hand. Without --remerge-diff (git before 2.35) this can name too many files, never too few. */
export function mergeFilesBySides(root, sha, [ours, theirs]) {
  let fork;
  try { fork = git(root, ['merge-base', ours, theirs]).trim(); } catch { return [...new Set([...between(root, ours, sha), ...between(root, theirs, sha)])].sort(); } // no common history
  const [byOurs, byTheirs, fromOurs, fromTheirs] = [[fork, ours], [fork, theirs], [ours, sha], [theirs, sha]].map(([a, b]) => new Set(between(root, a, b)));
  const all = new Set([...byOurs, ...byTheirs, ...fromOurs, ...fromTheirs]);
  // a file that one side changed is clean when the merge has that side's version: it differs from the other parent only
  const clean = f => byOurs.has(f) !== byTheirs.has(f) && fromOurs.has(f) === byTheirs.has(f) && fromTheirs.has(f) === byOurs.has(f);
  return [...all].filter(f => !clean(f)).sort();
}

/** The files changed by hand in a merge commit: conflict fixes and extra edits. */
function mergeFiles(root, sha, parents) {
  if (parents.length > 2) return between(root, parents[0], sha); // git cannot redo a merge of 3 or more: name all it brought in
  try {
    return names(git(root, ['show', '--remerge-diff', '--no-show-signature', '--format=', ...NAMES, sha]));
  } catch { return mergeFilesBySides(root, sha, parents); }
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
