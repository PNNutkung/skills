// `dod.mjs renumber`: gives the branch the next free ADR number and plugin version after another pull request took its ones, also inside a merge that
// stopped on conflicts. It changes only what the branch wrote: its ADR file and index row, the lines that it added, and the version.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { adrFileName, dropRow, parseFrontmatter, upsertRow } from './adr.mjs';
import { adrDir, entryOf, listAdrs, readAt } from './adrio.mjs';
import { defaultBranch, versionIn } from './claims.mjs';
import { MANIFEST, compareVersions, highest, isShipped, kindOf, nextVersion, pick } from './numbers.mjs';

/** A wrong use of the command (exit 2). */
export class RenumberError extends Error {}

const git = (repo, args) => execFileSync('git', ['-C', repo, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
const tryGit = (repo, args) => { try { return git(repo, args); } catch { return null; } };
const nul = text => String(text ?? '').split('\0').filter(Boolean);
const read = (repo, path, encoding = 'utf8') => { try { return readFileSync(join(repo, path), encoding); } catch { return null; } };
/** A side of a file in conflict: 1 the common base, 2 ours, 3 theirs. */
const stage = (repo, n, path) => tryGit(repo, ['show', `:${n}:${path}`]);
const unmerged = repo => nul(tryGit(repo, ['diff', '--name-only', '--diff-filter=U', '-z']));

/** The manifest text with another version and every other byte the same, or null when it has no version. */
export function setVersion(text, to) {
  for (const m of String(text ?? '').matchAll(/("version"\s*:\s*")[^"]*"/g)) {
    const next = `${text.slice(0, m.index)}${m[1]}${to}"${text.slice(m.index + m[0].length)}`;
    if (versionIn(next) === to) return next; // the top one, not a "version" inside another object
  }
  return null;
}

/** The ADR that the branch added, by its slug or as the only one; null when it added none. */
function ownAdr(repo, slug, refs) {
  const dir = adrDir(repo), theirs = new Set([...new Set(refs)].flatMap(r => nul(tryGit(repo, ['ls-tree', '-r', '-z', '--name-only', r, '--', dir]))));
  const slugOf = a => parseFrontmatter(a.text).slug ?? a.file.split('/').pop().slice(5, -3);
  const added = listAdrs(repo).filter(a => !theirs.has(a.file));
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
  const commits = (tryGit(repo, ['rev-list', '--first-parent', '--parents', 'HEAD', ...(base ? [`^${base}`] : [])]) ?? '').trim().split('\n');
  for (const line of commits) {
    const [commit, ...parents] = line.split(' ');
    const v = at(commit), before = highest(parents.map(at));
    if (before && compareVersions(v, before) === 1) return v;
  }
  return null;
}

/** The numbers (from 1) of the lines of each file that the branch added: Map path -> [n]. ref: what the branch is compared with. */
function addedLines(repo, ref) {
  const diff = (...more) => git(repo, ['diff', '--no-ext-diff', '--no-color', '--no-prefix', '-M', '--diff-filter=d', ...more, ref]);
  // both lists have the files in one order; with -U0 no line of a file can start with "diff --git"
  const names = nul(diff('--name-only', '-z')), parts = diff('-U0').split(/^diff --git .*$/m).slice(1);
  const at = part => [...part.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)].flatMap(m => Array.from({ length: Number(m[2] ?? 1) }, (_, i) => Number(m[1]) + i));
  return new Map(names.map((path, i) => [path, at(parts[i] ?? '')]));
}

/** One line with the old file name and each `ADR 50` or `ADR 0050` changed. */
function follow(line, from, to, oldName, newName) {
  return line.split(oldName).join(newName)
    .replace(new RegExp(`\\b(ADRs?[ -]#?)(0*${from})(?!\\d)`, 'g'), (_, head, n) => head + String(to).padStart(n.length, '0'));
}

/** The ADR text with its new number in the title and in its prose. An approval covers the Definition of done and the Interface: they stay as they are. */
function renumberText(text, from, to, oldName, newName) {
  let kept = false, fence = false;
  return text.split('\n').map(line => {
    if (/^\s*(?:```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^## /.test(line)) kept = /^## (?:Definition of done|Interface)\s*$/.test(line);
    return kept ? line : follow(line, from, to, oldName, newName);
  }).join('\n').replace(/^# \d+\. /m, `# ${to}. `);
}

/** The index of a merge that stopped: their text, when our side changed only the row of our ADR; else null. */
function theirIndex(repo, path, name) {
  const [base, ours, theirs] = [1, 2, 3].map(n => stage(repo, n, path));
  return base !== null && ours !== null && dropRow(ours, name) === dropRow(base, name) ? theirs : null;
}

/** The manifest of a merge that stopped: their text, when our side changed only the version; else null. */
function theirManifest(repo) {
  const [base, ours, theirs] = [1, 2, 3].map(n => stage(repo, n, MANIFEST));
  return base !== null && ours !== null && setVersion(base, versionIn(ours)) === ours ? theirs : null;
}

/**
 * claims: what claims.mjs found. -> { ok, adr: { from, to } | null, version: { from, to } | null, files, conflicts, unread? }
 * It stages only the two files that it takes out of a conflict, and never commits.
 */
export function renumber({ repo, slug, claims }) {
  const base = defaultBranch(repo)?.ref;
  const merging = tryGit(repo, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'])?.trim();
  const fork = base && tryGit(repo, ['merge-base', base, 'HEAD'])?.trim();
  const mine = ownAdr(repo, slug, [fork, base, merging].filter(Boolean));
  const files = new Set(), stuck = unmerged(repo), resolved = [];
  const put = (path, text, encoding) => { if (text !== read(repo, path, encoding)) { writeFileSync(join(repo, path), text, encoding); files.add(path); } };

  let adr = null;
  if (mine) {
    const dir = adrDir(repo), index = `${dir}/README.md`, oldName = mine.file.split('/').pop();
    const others = claims.adr.filter(h => h.file !== mine.file);
    const to = others.some(h => h.n === mine.n) ? pick({ adr: others, version: [] }).adr : mine.n;
    const slugPart = oldName.slice(5, -3), newName = adrFileName(to, slugPart), file = `${dir}/${newName}`;
    if (to !== mine.n) {
      adr = { from: mine.n, to };
      const ref = merging ?? fork;
      const lines = ref ? addedLines(repo, ref) : new Map();
      renameSync(join(repo, mine.file), join(repo, file));
      writeFileSync(join(repo, file), renumberText(mine.text, mine.n, to, oldName, newName));
      files.add(file);
      for (const [path, at] of lines) {
        if ([mine.file, index].includes(path)) continue;
        const text = read(repo, path, 'latin1'); // every byte stays as it is, also in a file that is not UTF-8
        if (text === null || text.includes('\0')) continue;
        const all = text.split('\n');
        for (const n of at) if (all[n - 1] !== undefined) all[n - 1] = follow(all[n - 1], mine.n, to, oldName, newName);
        put(path, all.join('\n'), 'latin1');
      }
    }
    const before = stuck.includes(index) ? theirIndex(repo, index, oldName) : read(repo, index);
    if (before !== null && (adr || stuck.includes(index))) {
      put(index, upsertRow(dropRow(before, oldName), entryOf({ n: to, file, text: read(repo, file) })));
      if (stuck.includes(index)) resolved.push(index);
    }
  }

  let version = null;
  const inConflict = stuck.includes(MANIFEST);
  const text = inConflict ? theirManifest(repo) : read(repo, MANIFEST);
  const now = inConflict ? versionIn(stage(repo, 2, MANIFEST)) : versionIn(text);
  if (text !== null && compareVersions(now, now) === 0) {
    const changed = fork ? nul(tryGit(repo, ['diff', '--name-only', '-z', fork, 'HEAD'])) : [];
    const own = ownVersion(repo, base), step = own ? kindOf(own) : changed.some(isShipped) ? 'patch' : null;
    const top = highest([...claims.version.filter(h => h.by !== 'local').map(h => h.version), ...(merging ? [versionIn(readAt(repo, merging, MANIFEST))] : [])]);
    const to = step && top && compareVersions(now, top) !== 1 ? nextVersion(top, step) : now;
    if (to !== now) version = { from: now, to };
    if (version || inConflict) put(MANIFEST, setVersion(text, to));
    if (inConflict) resolved.push(MANIFEST);
  }
  if (resolved.length) git(repo, ['add', '--', ...resolved]);
  return { ok: true, adr, version, files: [...files].sort(), conflicts: unmerged(repo), ...(claims.unread ? { unread: claims.unread } : {}) };
}
