// `dod.mjs renumber`: gives the branch the next free ADR number and plugin version after another pull request took its ones, also inside a merge that
// stopped on conflicts. It changes only what the branch wrote: its ADR file and index row, the lines that it added, and the version.
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { adrFileName, dropRow, upsertRow } from './adr.mjs';
import { adrDir, entryOf, git, listAdrs, nul, readAt, tryGit } from './adrio.mjs';
import { versionIn } from './claims.mjs';
import { defaultBranchOf } from './default-branch.mjs';
import { MANIFEST, compareVersions, highest, isShipped, kindOf, nextVersion, pick } from './numbers.mjs';

/** A wrong use of the command (exit 2). */
export class RenumberError extends Error {}

/** True for a file of the repo itself: no link, and no folder on its way is a link, so nothing outside the repo can change. */
function plain(repo, path) {
  const at = join(repo, path);
  try { return lstatSync(at).isFile() && realpathSync(dirname(at)) === join(realpathSync(repo), dirname(path)); } catch { return false; }
}
const read = (repo, path, encoding = 'utf8') => (plain(repo, path) ? readFileSync(join(repo, path), encoding) : null);
/** A side of a file in conflict: 1 the common base, 2 ours, 3 theirs. */
const stage = (repo, n, path) => tryGit(repo, ['show', `:${n}:${path}`]);
const unmerged = repo => nul(git(repo, ['diff', '--name-only', '--diff-filter=U', '-z']));

/** The manifest text with another version and every other byte the same, or null when it has no version. */
export function setVersion(text, to) {
  for (const m of text.matchAll(/("version"\s*:\s*")[^"]*"/g)) {
    const next = `${text.slice(0, m.index)}${m[1]}${to}"${text.slice(m.index + m[0].length)}`;
    if (versionIn(next) === to) return next; // the top one, not a "version" inside another object
  }
  return null;
}

/** The ADR that the branch added, by its slug or as the only one; null when it added none. */
function ownAdr(repo, slug, refs) {
  const dir = adrDir(repo), theirs = new Set([...new Set(refs)].flatMap(r => nul(git(repo, ['ls-tree', '-r', '-z', '--name-only', r, '--', dir]))));
  const slugOf = a => a.file.split('/').pop().slice(5, -3);
  const added = listAdrs(repo).filter(a => !theirs.has(a.file) && plain(repo, a.file));
  if (slug) {
    const mine = added.find(a => slugOf(a) === slug);
    if (!mine) throw new RenumberError(`the branch added no ADR with the slug ${slug}`);
    return mine;
  }
  if (added.length > 1) throw new RenumberError(`the branch added ${added.length} ADRs (${added.map(slugOf).join(', ')}): name one with --slug`);
  return added[0] ?? null;
}

/** The version that the branch itself chose: of its newest commit (or the files not committed yet) that is above all its parents. */
function ownVersion(repo, base) {
  const seen = new Map();
  const at = rev => { if (!seen.has(rev)) seen.set(rev, versionIn(readAt(repo, rev, MANIFEST))); return seen.get(rev); };
  const now = versionIn(read(repo, MANIFEST)), head = at('HEAD');
  if (!tryGit(repo, ['rev-parse', '-q', '--verify', 'MERGE_HEAD']) && compareVersions(now, head) === 1) return now;
  const commits = git(repo, ['rev-list', '--first-parent', '--parents', 'HEAD', ...(base ? [`^${base}`] : [])]).trim().split('\n');
  for (const line of commits) {
    const [commit, ...parents] = line.split(' ');
    const v = at(commit), before = highest(parents.map(at));
    if (before && compareVersions(v, before) === 1) return v;
  }
  return null;
}

/** The files that differ from ref: Map path -> its path there (null: a new file, also one that git does not see as a rename any more). */
function changedSince(repo, ref) {
  const parts = nul(git(repo, ['diff', '--no-ext-diff', '--name-status', '-z', '-M', '--diff-filter=d', ref])), found = new Map();
  while (parts.length) {
    const [kind, from] = parts.splice(0, 2);
    found.set(kind.startsWith('R') ? parts.shift() : from, kind === 'A' ? null : from);
  }
  return found;
}

/**
 * The numbers (from 1) of the lines that the file has and ref lacks. was: its path at ref (null: not there). One diff for each file, so no text in it can
 * look like another file. A line that the same hunk also removes is not new: git shows the last line so when only its line end changed.
 */
function addedSince(repo, ref, was, path) {
  if (was === null || tryGit(repo, ['cat-file', '-t', `${ref}:${was}`]) !== 'blob\n') return { has: () => true }; // not a blob: it was a submodule
  const diff = git(repo, ['--literal-pathspecs', 'diff', '--no-ext-diff', '--no-textconv', '--no-color', '--text', '-U0', '--inter-hunk-context=0', `${ref}:${was}`, '--', path]);
  const added = new Set();
  let n = 0, removed = new Set();
  for (const line of diff.split('\n')) {
    const hunk = /^@@ -\S+ \+(\d+)/.exec(line);
    if (hunk) { n = Number(hunk[1]); removed = new Set(); } else if (line.startsWith('-')) removed.add(line.slice(1));
    else if (line.startsWith('+')) { if (!removed.has(line.slice(1))) added.add(n); n += 1; }
  }
  return added;
}

const latin1 = text => Buffer.from(text, 'utf8').toString('latin1');

/** One line with the old file name and each `ADR N` (also `ADR 000N`) changed. A line that links another ADR with that number is about the other one. */
function follow(line, { from, to, oldName, newName }) {
  const moved = line.split(oldName).join(newName);
  if (new RegExp(`(?<!\\d)${oldName.slice(0, 5)}[^\\s)]*\\.md`).test(moved)) return moved;
  return moved.replace(new RegExp(`\\b(ADRs?[ -]#?)(0*${from})(?!\\d)`, 'g'), (_, head, n) => head + String(to).padStart(n.length, '0'));
}

/** The files of the branch with a mention: [[path, new latin1 text]]. Only a line that is in none of the refs is the branch's own; skip: paths to leave alone. */
function mentions(repo, refs, skip, move) {
  const at = { ...move, oldName: latin1(move.oldName), newName: latin1(move.newName) }, since = refs.map(ref => [ref, changedSince(repo, ref)]);
  const [[, own]] = since;
  return [...own.keys()].filter(path => !skip.includes(path) && since.every(([, files]) => files.has(path))).flatMap(path => {
    const text = read(repo, path, 'latin1'); // every byte stays as it is, also in a file that is not UTF-8
    if (text === null || text.includes('\0')) return [];
    const lines = text.split('\n'), next = lines.map(l => follow(l, at));
    if (next.join('\n') === text) return [];
    const added = since.map(([ref, files]) => addedSince(repo, ref, files.get(path), path));
    return [[path, lines.map((l, i) => (added.every(a => a.has(i + 1)) ? next[i] : l)).join('\n')]];
  });
}

const QUOTE = /^(?:[TS]\d+|- A\d+): /;
/**
 * The ADR text with its new number in the title and in its prose. An approval covers the Definition of done and the Interface, and adr-check wants the
 * questions, answers and quotes word for word: they stay as they are.
 */
function renumberText(text, move) {
  let section = false, part = false, fence = false;
  return text.split('\n').map(line => {
    if (/^\s*(?:```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^## /.test(line)) { section = /^## (?:Definition of done|Interface)\s*$/.test(line); part = false; }
    if (!fence && /^### /.test(line)) part = /^### [AD]\d+: /.test(line);
    return section || part || QUOTE.test(line) ? line : follow(line, move);
  }).join('\n').replace(/^# \d+\. /m, `# ${move.to}. `);
}

const LABEL = /^(<{7}|\|{7}|>{7}) .*$/gm;
/** True when the file still holds the conflict as git wrote it. Git writes it again in a temp folder; a file that the user worked on is not the same. */
function untouched(repo, path) {
  const dir = mkdtempSync(join(tmpdir(), 'renumber-')), index = join(dir, 'index'), work = join(dir, 'work');
  let same = false;
  try {
    const gitDir = git(repo, ['rev-parse', '--absolute-git-dir']).trim();
    copyFileSync(join(gitDir, 'index'), index);
    mkdirSync(work);
    git(work, ['--git-dir', gitDir, '--work-tree', work, '--literal-pathspecs', '-c', 'core.hooksPath=/dev/null', 'checkout', '--merge', '--', path], { env: { ...process.env, GIT_INDEX_FILE: index } });
    same = readFileSync(join(work, path), 'latin1').replace(LABEL, '$1') === read(repo, path, 'latin1')?.replace(LABEL, '$1');
  } catch { /* git could not write it: the file stays in conflict */ }
  rmSync(dir, { recursive: true, force: true });
  return same;
}

/** The index of a merge that stopped: their text, when our side changed only the row of our ADR; else null. */
function theirIndex(repo, path, name) {
  const [base, ours, theirs] = [1, 2, 3].map(n => stage(repo, n, path));
  return base !== null && ours !== null && dropRow(ours, name) === dropRow(base, name) && untouched(repo, path) ? theirs : null;
}

/** The manifest of a merge that stopped: their text, when our side changed only the version; else null. */
function theirManifest(repo) {
  const [base, ours, theirs] = [1, 2, 3].map(n => stage(repo, n, MANIFEST));
  return base !== null && ours !== null && versionIn(theirs) && setVersion(base, versionIn(ours)) === ours && untouched(repo, MANIFEST) ? theirs : null;
}

/**
 * claims: what claims.mjs found. -> { ok, adr: { from, to } | null, version: { from, to } | null, files, conflicts, unread? }
 * It stages only the two files that it takes out of a conflict, and never commits. All texts are made before the first write.
 */
export function renumber({ repo, slug, claims }) {
  const base = defaultBranchOf(repo, { remote: true })?.ref;
  const merging = tryGit(repo, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'])?.trim();
  const fork = base && tryGit(repo, ['merge-base', base, 'HEAD'])?.trim();
  const mine = ownAdr(repo, slug, [fork, base, merging].filter(Boolean));
  const stuck = unmerged(repo), resolved = [], texts = new Map();
  if (stuck.length && !merging) throw new RenumberError(`${stuck.join(', ')}: in conflict with no merge open (a rebase or a cherry-pick?): finish that first, then run renumber`);
  const put = (path, text, encoding = 'utf8') => { if (text !== read(repo, path, encoding)) texts.set(path, Buffer.from(text, encoding)); };

  let adr = null, moved = null;
  if (mine) {
    const dir = adrDir(repo), index = `${dir}/README.md`, oldName = mine.file.split('/').pop();
    const others = claims.adr.filter(h => h.file !== mine.file);
    const to = others.some(h => h.n === mine.n) ? pick({ adr: others, version: [] }).adr : mine.n;
    const newName = adrFileName(to, oldName.slice(5, -3)), file = `${dir}/${newName}`;
    let { text } = mine;
    if (to !== mine.n) {
      const move = { from: mine.n, to, oldName, newName };
      adr = { from: mine.n, to };
      moved = file;
      text = renumberText(text, move);
      put(file, text);
      if (fork) for (const [path, next] of mentions(repo, [...new Set([fork, base, merging].filter(Boolean))], [mine.file, index, ...stuck], move)) put(path, next, 'latin1');
    }
    const before = stuck.includes(index) ? theirIndex(repo, index, oldName) : read(repo, index);
    if (before !== null && (adr || stuck.includes(index))) {
      put(index, upsertRow(dropRow(before, oldName), entryOf({ n: to, file, text })));
      if (stuck.includes(index)) resolved.push(index);
    }
  }

  let version = null;
  const inConflict = stuck.includes(MANIFEST);
  const text = inConflict ? theirManifest(repo) : texts.get(MANIFEST)?.toString() ?? read(repo, MANIFEST); // the ADR step can have changed it
  const now = inConflict ? versionIn(stage(repo, 2, MANIFEST)) : versionIn(text);
  if (text !== null && compareVersions(now, now) === 0) {
    const changed = fork ? nul(git(repo, ['diff', '--name-only', '-z', fork, 'HEAD'])) : [];
    const own = ownVersion(repo, base), step = own ? kindOf(own) : changed.some(isShipped) ? 'patch' : null;
    const top = highest([...claims.version.filter(h => h.by !== 'local').map(h => h.version), ...(merging ? [versionIn(readAt(repo, merging, MANIFEST))] : [])]);
    const to = step && top && compareVersions(now, top) !== 1 ? nextVersion(top, step) : now;
    if (to !== now) version = { from: now, to };
    if (version || inConflict) put(MANIFEST, setVersion(text, to));
    if (inConflict) resolved.push(MANIFEST);
  }
  if (moved) renameSync(join(repo, mine.file), join(repo, moved));
  for (const [path, bytes] of texts) writeFileSync(join(repo, path), bytes);
  if (resolved.length) git(repo, ['add', '--', ...resolved]);
  return { ok: true, adr, version, files: [...texts.keys()].sort(), conflicts: unmerged(repo), ...(claims.unread ? { unread: claims.unread } : {}) };
}
