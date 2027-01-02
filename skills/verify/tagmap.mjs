// The tagged test titles a preset run can credit (ADR 0024): which test files the command names, and the `// <Id> / <kind>` tags in them.
// tags.mjs and testlines.mjs are byte copies of the paired-agent-tdd files (rules/checks/copies.mjs), so this skill installs alone.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defaultBranchOf } from './default-branch.mjs';
import { readTags } from './tags.mjs';
import { JS_FILE, PY_FILE, langOf } from './testlines.mjs';

const isTestFile = f => JS_FILE.test(f) || PY_FILE.test(f);
const SPLIT = /[\s;&|()]+/;
// a word as the shell would pass it: quotes off, a leading ./ off, a pytest node id (file.py::name) cut to its file
const clean = w => w.replace(/^['"]+|['"]+$/g, '').replace(/^(?:\.\/)+/, '').replace(/::.*$/, '');

const GLOB = /[*?[\]{}]/;

/**
 * testFiles(run, tracked, { changed }) -> { files, named }. A word of the command that is a test file path, a tracked file or a tracked folder
 * names files; a glob, an option and the folder after `cd` name nothing. With no such word, files = the test files in `changed` (the branch's
 * changes, so an old test of another feature whose tag reuses a short id credits nothing: review F2) or, without `changed`, every test file
 * in `tracked`; named = false (A1). Pure.
 */
export function testFiles(run, tracked, { changed } = {}) {
  const list = Array.isArray(tracked) ? tracked : [];
  const tests = list.filter(isTestFile), known = new Set(list), out = [];
  const add = f => { if (!out.includes(f)) out.push(f); };
  let afterCd = false;
  for (const raw of String(run ?? '').split(SPLIT)) {
    const w = clean(raw);
    const skip = afterCd;
    afterCd = w === 'cd';
    if (!w || skip || afterCd || w.startsWith('-') || GLOB.test(w)) continue;
    if (isTestFile(w) || known.has(w)) { add(w); continue; }
    const dir = `${w.replace(/\/+$/, '')}/`;
    for (const f of tests) if (f.startsWith(dir)) add(f);
  }
  if (out.length) return { files: out, named: true };
  return { files: Array.isArray(changed) ? changed.filter(isTestFile) : tests, named: false };
}

/**
 * tagTitles(files, read, ids, { named }) -> { titles: Map<id, Set<title>>, warnings: [{ file, line?, why }] }. Pure; read(file) -> text | null.
 * A bad tag is a warning and credits nothing (A4); a title with ${ credits nothing (A7); kinds are not checked (A5).
 * A named file that cannot be read or is not js/py is a warning with its path (A8); an unnamed one is skipped quietly.
 */
export function tagTitles(files, read, ids, { named = true } = {}) {
  const titles = new Map(), warnings = [];
  for (const file of files) {
    if (!langOf(file)) { if (named) warnings.push({ file, why: `not a js or py test file: ${file}` }); continue; }
    const text = read(file);
    if (typeof text !== 'string') { if (named) warnings.push({ file, why: `cannot read ${file}` }); continue; }
    const r = readTags(file, text, ids);
    for (const t of r.tags) {
      if (t.test.includes('${')) continue;
      if (!titles.has(t.dod)) titles.set(t.dod, new Set());
      titles.get(t.dod).add(t.test);
    }
    for (const b of r.bad) warnings.push({ file: b.file, line: b.line, why: b.why });
  }
  return { titles, warnings };
}

const gitList = (repo, args) => execFileSync('git', [...args, '-z'], { cwd: repo, encoding: 'utf8', maxBuffer: Infinity, stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean);

// The files git knows here: tracked plus untracked and not ignored (review F5); [] outside a git repo.
function repoFiles(repo) {
  try { return [...new Set([...gitList(repo, ['ls-files']), ...gitList(repo, ['ls-files', '--others', '--exclude-standard'])])]; } catch { return []; }
}

// The branch's changes since the merge base with the default branch, uncommitted and untracked files included; undefined with no base.
function branchChanges(repo) {
  try {
    const branch = defaultBranchOf(repo)?.ref;
    if (!branch) return undefined;
    const base = execFileSync('git', ['merge-base', 'HEAD', branch], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return [...new Set([...gitList(repo, ['diff', '--name-only', '--diff-filter=d', base]), ...gitList(repo, ['ls-files', '--others', '--exclude-standard'])])];
  } catch { return undefined; }
}

/**
 * tagMap({ run, repo, ids, cache }) -> tagTitles over the files `run` names in `repo`, else the branch's changed test files.
 * `cache` (a Map, optional) keeps the git lists and each file's text across the commands of one run (review F7).
 */
export function tagMap({ run, repo, ids, cache = new Map() }) {
  const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
  const tracked = once('\0files', () => repoFiles(repo));
  const { files, named } = testFiles(run, tracked, { changed: once('\0changed', () => branchChanges(repo)) });
  const read = f => once(`file:${f}`, () => { try { return readFileSync(join(repo, f), 'utf8'); } catch { return null; } });
  return tagTitles(files, read, ids, { named });
}
