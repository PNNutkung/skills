// Which test files ran a line (ADR 0042). The first run of the engine runs each test file once with no mutant; coverageRun() makes that run write coverage:
// Node through its own NODE_V8_COVERAGE, Python through pyhook/sitecustomize.py and coverage.py. Each process a test starts writes a document of its own,
// so a program that a test spawns counts too. readCoverage() joins the documents of one test file; testsReaching() picks the test files of a mutant.
// Leaving a test file out can only leave a false survivor (the gate gets stricter), never hide a bug; the sweep of the engine looks for those.
// The documents are written by tested code: they are read as regular files only and checked, and a broken one means "not known", never a throw.
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The folder of the Python hook. A sandbox may refuse to mount a folder of an installed skill, so the engine gives a copy of it. */
export const PYHOOK = join(dirname(fileURLToPath(import.meta.url)), 'pyhook');
const BY_LINE = new Set(['.js', '.mjs', '.cjs']);
const BY_FILE = new Set(['.ts', '.tsx', '.jsx', '.mts', '.cts']); // a tool translates these: V8 sees other positions than the source has
// Tested code can write what it likes into the folder: past these sizes a record is not read (a real document of a test here is below 1 MB)
export const DOC_BYTES_MAX = 32 * 2 ** 20, FOLDER_BYTES_MAX = 256 * 2 ** 20;
const WORST = ['partial', 'nocov', 'none', 'ok'];
const ext = file => extname(file).toLowerCase();

/** 'js', 'py', or null for a language that writes no coverage here */
export const familyOf = file => (BY_LINE.has(ext(file)) || BY_FILE.has(ext(file)) ? 'js' : ext(file) === '.py' ? 'py' : null);

/** The environment entries ('K=V') that make a test run in `tree` write its coverage into `dir`. env: the entries the run gets anyway; hook: where the Python hook is. */
export function coverageRun(dir, tree, env = [], hook = PYHOOK) {
  const path = env.findLast(e => e.startsWith('PYTHONPATH='))?.slice('PYTHONPATH='.length);
  return [`NODE_V8_COVERAGE=${dir}`, `MUTATION_COVER_DIR=${dir}`, `MUTATION_COVER_ROOT=${tree}`, `PYTHONPATH=${hook}:${path ?? tree}`];
}

const offset = n => Number.isInteger(n) && n >= 0;
const validRange = r => offset(r?.startOffset) && offset(r.endOffset) && typeof r.count === 'number';
/** The parts of a script that ran, as [start, end) pairs in order: at each char the smallest range around it decides. */
function ranParts(ranges) {
  const sorted = [...ranges].sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  const out = [], open = [];
  let pos = 0;
  const upTo = end => { if (open.at(-1)?.count > 0) out.push([pos, end]); pos = Math.max(pos, end); };
  const closeUntil = start => { while (open.length && open.at(-1).endOffset <= start) { upTo(open.at(-1).endOffset); open.pop(); } };
  for (const r of sorted) {
    closeUntil(r.startOffset);
    upTo(r.startOffset);
    open.push(r);
  }
  closeUntil(Infinity);
  return out.filter(([start, end]) => start < end);
}

// the repo-relative path of a script url inside the tree, or null
function inTree(url, tree) {
  let abs = null;
  try { abs = url.startsWith('file:') ? fileURLToPath(url.split(/[?#]/)[0]) : url.startsWith('/') ? url : null; } catch { /* not a path */ }
  if (!abs?.startsWith(tree + sep)) return null;
  const path = abs.slice(tree.length + 1);
  return path.split(sep).includes('node_modules') ? null : path;
}

function addNode(files, doc, tree) {
  for (const s of doc.result) {
    const path = inTree(s.url, tree);
    if (!path) continue;
    const ranges = s.functions.flatMap(f => f.ranges);
    if (!ranges.every(validRange)) throw new Error('a range is not valid');
    const rec = files.get(path) ?? { ends: new Set(), parts: [] };
    rec.ends.add(ranges.reduce((n, r) => Math.max(n, r.endOffset), 0));
    rec.parts.push(...ranParts(ranges));
    files.set(path, rec);
  }
}

function addPython(files, doc) {
  for (const [path, { statements, ran }] of Object.entries(doc.files ?? {})) {
    if (familyOf(path) !== 'py' || ![statements, ran].every(list => Array.isArray(list) && list.every(offset))) throw new Error('a record is not valid');
    const rec = files.get(path) ?? { statements: new Set(), ran: new Set() };
    for (const n of statements) rec.statements.add(n);
    for (const n of ran) rec.ran.add(n);
    files.set(path, rec);
  }
}

const worst = states => WORST.find(s => states.includes(s));

/** What one test run wrote into `dir`: { files: Map(path -> record), state, js, py }. js, py: 'ok', 'none' (no document at all), 'partial' (some of it is lost),
 *  py also 'nocov' (no coverage.py); state: the worst of both. A language with no document while the other has one did not run: 'ok'. */
export function readCoverage(dir, tree, { docMax = DOC_BYTES_MAX, folderMax = FOLDER_BYTES_MAX } = {}) {
  try { tree = realpathSync(tree); } catch { /* gone: no path is inside it */ }
  const files = new Map(), js = ['ok'], py = ['ok'];
  let names = [], docs = 0, bytes = 0;
  try { if (lstatSync(dir).isDirectory()) names = readdirSync(dir).sort(); } catch { /* the run could not write there */ } // a link in its place is not the folder we made
  for (const name of names) {
    const node = /^coverage-.*\.json$/.test(name), python = /^py-.*\.json$/.test(name);
    const file = join(dir, name);
    if (!node && !python) continue;
    try {
      const st = lstatSync(file);
      if (!st.isFile()) continue; // never follow a link that tested code made
      docs++;
      bytes += st.size;
      if (st.size > docMax || bytes > folderMax) throw new Error('too large to read');
      const doc = JSON.parse(readFileSync(file, 'utf8'));
      if (node) addNode(files, doc, tree);
      else {
        if (!['ok', 'nocov', 'partial'].includes(doc.state)) throw new Error('no state');
        py.push(doc.state);
        addPython(files, doc);
      }
    } catch { (node ? js : py).push('partial'); }
  }
  const state = docs ? { js: worst(js), py: worst(py) } : { js: 'none', py: 'none' };
  return { files, state: worst([state.js, state.py]), ...state };
}

/** Whether the test ran `line` of `text`. JavaScript: a char of the line that is not blank, or the last char before it, ran (V8 can start a range at an operator of the line
 *  before). When the positions do not fit the text (a tool translated it), or Python has no statement on the line, any run of the file counts. */
export function reached(record, text, line) { // blanks say nothing: the indent of a line belongs to the code around it
  if (record.statements) return !record.statements.has(line) || record.ran.has(line);
  if (!fits(record, text)) return true;
  const lines = text.split('\n'), start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  const at = [];
  for (let i = start; i < start + lines[line - 1].length; i++) if (text[i].trim()) at.push(i);
  let before = start;
  do before--; while (before >= 0 && !text[before].trim());
  if (before >= 0) at.push(before);
  return at.some(i => record.parts.some(([a, b]) => a <= i && i < b));
}
// V8 lists the whole script as its largest range, so its end is the length of the code that ran
const fits = (record, text) => [...record.ends].every(n => n === text.length);

/** Whether a record can say which lines ran (false: only that the file ran). */
export const byLine = (file, record, text) => familyOf(file) === 'py' || (BY_LINE.has(ext(file)) && fits(record, text));

/** mutant: { file, line, text }; records: Map(test file -> readCoverage()); linked: the test files the import rule of today picks; strict: the ones whose
 *  static imports reach the file. -> { run: the test files to run now, left: linked ones that did not run the line, for the sweep }. */
export function testsReaching({ file, line, text }, records, linked, { strict = [] } = {}) {
  const family = familyOf(file), link = new Set(linked);
  if (!family) return { run: [...linked], left: [] };
  const seen = [...records.values()].some(r => r.files.has(file));
  const near = new Set(seen ? [] : strict); // no test shows the file at all (Jest runs code where V8 does not name it): its importers are the best guess
  const ran = r => { const rec = r.files.get(file); return rec !== undefined && (BY_FILE.has(ext(file)) || reached(rec, text, line)); };
  const run = [...records].filter(([t, r]) => ran(r) || (r[family] !== 'ok' && link.has(t)) || near.has(t)).map(([t]) => t);
  const now = new Set(run);
  return { run, left: [...records.keys()].filter(t => link.has(t) && !now.has(t)) };
}
