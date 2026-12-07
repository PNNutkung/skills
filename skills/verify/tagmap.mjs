// The tagged test titles a preset run can credit (ADR 0024): which test files the command names, and the `// <Id> / <kind>` tags in them.
// tags.mjs and testlines.mjs are byte copies of the paired-agent-tdd files (rules/checks/copies.mjs), so this skill installs alone.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readTags } from './tags.mjs';
import { JS_FILE, PY_FILE, langOf } from './testlines.mjs';

const isTestFile = f => JS_FILE.test(f) || PY_FILE.test(f);
const SPLIT = /[\s;&|()]+/;
// a word as the shell would pass it: quotes off, a leading ./ off, a pytest node id (file.py::name) cut to its file
const clean = w => w.replace(/^['"]+|['"]+$/g, '').replace(/^(?:\.\/)+/, '').replace(/::.*$/, '');

/**
 * testFiles(run, tracked) -> { files, named }. A word of the command that is a test file path, a tracked file or a tracked folder
 * names files; with no such word, files = every tracked test file and named = false (A1). Pure.
 */
export function testFiles(run, tracked) {
  const list = Array.isArray(tracked) ? tracked : [];
  const tests = list.filter(isTestFile), known = new Set(list), out = [];
  const add = f => { if (!out.includes(f)) out.push(f); };
  for (const raw of String(run ?? '').split(SPLIT)) {
    const w = clean(raw);
    if (!w || w.startsWith('-')) continue;
    if (isTestFile(w) || known.has(w)) { add(w); continue; }
    const dir = `${w.replace(/\/+$/, '')}/`;
    for (const f of tests) if (f.startsWith(dir)) add(f);
  }
  return out.length ? { files: out, named: true } : { files: tests, named: false };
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

/** tagMap({ run, repo, ids }) -> tagTitles over the files `run` names in `repo` (git ls-files, readFileSync). */
export function tagMap({ run, repo, ids }) {
  let tracked = [];
  try { tracked = execFileSync('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean); } catch { /* not a git repo: only named files */ }
  const { files, named } = testFiles(run, tracked);
  const read = f => { try { return readFileSync(join(repo, f), 'utf8'); } catch { return null; } };
  return tagTitles(files, read, ids, { named });
}
