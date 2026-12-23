// The change set of the test-quality check (ADR 0028 Interface, DoD Scope and Lang): selectChanges({repo, base}) reads `git diff <base>...HEAD` plus the
// work tree (uncommitted edits and untracked files) and gives the added or edited test files with their changed lines, the changed source files with
// theirs, and the changed test files in a language the parser does not read (notChecked). Only JS/TS and Python sources are listed: the branch check
// reads lcov of those two families only.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

// A copy of the mutation skill's TEST and DOC patterns (skills/mutation/proc.mjs): a static import of a sibling skill is counted by the ratchet
// (cross-skill-import), and this skill must work installed alone. Keep the two equal.
export const TEST = /(^|\/)(tests?|__tests__|specs?|e2e|cypress|playwright)\/|(^|\/)(test_|conftest)[^/]*$|[_.](test|spec)\.\w+$/i;
export const DOC = /\.(md|json|ya?ml|toml|ini|cfg)$/i;
const FIXTURES = /(^|\/)fixtures\//;
const JS_EXT = new Set(['js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'mts', 'cts']);

/** The parseTests lang of a path: the JS family extension, `py`, or null for any other language. */
export function langOf(path) {
  const m = /\.([A-Za-z]+)$/.exec(basename(String(path)));
  if (!m) return null;
  const ext = m[1].toLowerCase();
  return JS_EXT.has(ext) ? ext : ext === 'py' ? 'py' : null;
}
export const isTestFile = p => TEST.test(p) && !DOC.test(p);
export const isSourceFile = p => !TEST.test(p) && !DOC.test(p) && !FIXTURES.test(p) && !basename(p).toLowerCase().includes('config');

/** `git diff -U0` text -> Map(path -> Set of new-side lines added or changed); deleted files and pure deletions give nothing. */
export function changedLines(patch) {
  const out = new Map();
  let file = null;
  for (const line of String(patch).split('\n')) {
    if (line.startsWith('+++ ')) { const name = line.slice(4).split('\t')[0]; file = name.startsWith('b/') ? name.slice(2) : null; continue; }
    const h = file && /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!h) continue;
    const start = Number(h[1]), count = h[2] === undefined ? 1 : Number(h[2]);
    if (!count) continue;
    if (!out.has(file)) out.set(file, new Set());
    for (let i = 0; i < count; i++) out.get(file).add(start + i);
  }
  return out;
}

/** `git diff -U0` text -> Map(path -> Set of new-side lines c) of the delete-only hunks (`+c,0`: lines were deleted between c and c + 1). */
export function deletionPoints(patch) {
  const out = new Map();
  let file = null;
  for (const line of String(patch).split('\n')) {
    if (line.startsWith('+++ ')) { const name = line.slice(4).split('\t')[0]; file = name.startsWith('b/') ? name.slice(2) : null; continue; }
    const h = file && /^@@ -\d+(?:,\d+)? \+(\d+),0 @@/.exec(line);
    if (!h) continue;
    if (!out.has(file)) out.set(file, new Set());
    out.get(file).add(Number(h[1]));
  }
  return out;
}

/** The changed lines of a test file plus, for each deletion point g (gaps) inside a test (start <= g and g + 1 <= end), the line g + 1: a test whose lines
 * were only deleted (an assert taken out) counts as edited; a deletion between two tests (a removed test) touches neither. tests: [{start, end}]. */
export function editedLines(lines, gaps, tests) {
  const out = new Set(lines);
  for (const g of gaps ?? []) if (tests.some(t => t.start <= g && g + 1 <= t.end)) out.add(g + 1);
  return out;
}

const git = (repo, args) => execFileSync('git', ['-C', repo, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } });

/**
 * repo: the work tree; base: the ref the branch started from.
 * -> {tests: [{file, lang, lines: Set, gaps: Set (deletionPoints)}], sources: Map(file -> Set of lines), notChecked: [file]}, each sorted by path. Throws when base is not a ref.
 */
export function selectChanges({ repo, base }) {
  let mergeBase;
  try { mergeBase = git(repo, ['merge-base', String(base), 'HEAD']).trim(); } catch { throw new Error(`base ${base} is not a ref with a merge base with HEAD in ${repo}`); }
  // the merge base against the work tree: the branch's commits plus the uncommitted edits, in the work tree's line numbers
  // rename detection on: a file moved with no change is no change, a moved file with edits counts only its edits (ADR 0031 A18)
  const patch = git(repo, ['diff', '-U0', '--no-color', '--no-ext-diff', '--no-textconv', '--find-renames', mergeBase, '--']);
  const touched = changedLines(patch), gaps = deletionPoints(patch);
  // git lists an untracked nested repo (a worktree or clone inside the repo) as one "dir/" entry: it is not this repo's change, so it is left out
  for (const f of git(repo, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(f => f && !f.endsWith('/'))) {
    const count = readFileSync(join(repo, f), 'utf8').replace(/\n$/, '').split('\n').length; // a final newline ends the last line
    touched.set(f, new Set(Array.from({ length: count }, (_, i) => i + 1)));
  }
  const tests = [], sources = new Map(), notChecked = [];
  for (const file of [...new Set([...touched.keys(), ...[...gaps.keys()].filter(isTestFile)])].sort()) {
    const lang = langOf(file);
    if (isTestFile(file)) {
      if (lang) tests.push({ file, lang, lines: touched.get(file) ?? new Set(), gaps: gaps.get(file) ?? new Set() });
      else notChecked.push(file);
    } else if (lang && isSourceFile(file)) sources.set(file, touched.get(file));
  }
  return { tests, sources, notChecked };
}

/** The text of each file at the merge base of base and HEAD, read at its old path when the branch moved it: Map(file -> text); a file the branch adds is left out. */
export function baseTexts({ repo, base, files }) {
  const mergeBase = git(repo, ['merge-base', String(base), 'HEAD']).trim(), old = new Map(), wanted = new Set(files);
  const parts = git(repo, ['diff', '--name-status', '-z', '--no-ext-diff', '--find-renames', '--diff-filter=MR', mergeBase, '--']).split('\0').filter(Boolean);
  while (parts.length) {
    const status = parts.shift(), from = parts.shift(), to = status.startsWith('R') ? parts.shift() : from;
    if (wanted.has(to)) old.set(to, git(repo, ['show', `${mergeBase}:${from}`]));
  }
  return old;
}
