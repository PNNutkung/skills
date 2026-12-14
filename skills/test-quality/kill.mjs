// The per-test kill check of the test-quality guard (ADR 0028 A24, DoD Kill): killCheck({added, mutation, runFile, runOne}) gives a Kill finding for each
// added test that kills none of the killed mutants of the sources its file imports. The mutation engine records only the test FILE that killed a mutant
// (`by`), so each test file with added tests runs with a per-test report (JUnit or jest JSON), narrowed by name to its added tests that have no kill yet,
// once with no mutant and then once per mutant, the mutants its own file killed first: every added test that fails in a run has a kill, and the file
// stops once each one has. The mutants of all files go to
// `jobs` workers at once, each with its own HEAD tree (the mutation skill's proc.extract, once per worker) where a mutant is written and undone around the
// run. A test the report does not name, or a runner with no report this check reads, falls back to the test run alone by name (runOne). makeRunner builds
// both runners; a mutant run gets a heap cap in NODE_OPTIONS, so a mutant that allocates without end dies (and fails) instead of filling the machine.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { reporterFor, runShell, shq } from './blank.mjs';
import { testResults } from './results.mjs';

const FIX = 'assert on the result the code under test gives, so that a change to that code makes the test fail; or remove the test';
const LINKS = ['node_modules', '.venv', 'venv'];
export const HEAP_MB = 2048;
const V8_FILE = /\.[cm]?js$/; // the files V8 coverage can list; a mutant elsewhere (Python, a transpiled file) is always tried
const NODE_TEST = /\bnode\b[^|;&]*\s--test(\s|$)/;
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// a test name as a regex: a ${...} part of a template name (a loop fills it in) matches any text
const namePattern = name => name.split(/\$\{[^}]*\}/).map(escapeRe).join('.*');

/** env with NODE_OPTIONS --max-old-space-size at most HEAP_MB: added when missing, lowered when larger (a shell profile may set 8192 for every node). */
export const capHeap = env => {
  const opts = env.NODE_OPTIONS ?? '', cap = `--max-old-space-size=${HEAP_MB}`;
  const m = /--max-old-space-size=(\d+)/.exec(opts);
  if (!m) return { ...env, NODE_OPTIONS: opts ? `${opts} ${cap}` : cap };
  return Number(m[1]) > HEAP_MB ? { ...env, NODE_OPTIONS: opts.replace(m[0], cap) } : env;
};

/**
 * The code that ran, from V8 coverage documents (NODE_V8_COVERAGE): {lines: Map(file -> Set of line numbers with code that ran), chars: Map(file ->
 * Uint8Array, 1 for each char that ran), all: Set of files whose ranges do not fit their text (a loader changed the code: count every line as run)}. root: the tree the urls point into; textOf(file) -> text | null.
 * A char counts with the count of the smallest range around it; the lines of all documents are joined.
 */
export function ranLines(docs, root, textOf) {
  const lines = new Map(), chars = new Map(), all = new Set();
  for (const s of docs.flatMap(d => d.result)) {
    if (!s.url?.startsWith('file:')) continue;
    const abs = fileURLToPath(s.url);
    if (!abs.startsWith(root + sep)) continue;
    const file = abs.slice(root.length + 1).split(sep).join('/'), text = textOf(file);
    if (text === null) continue;
    const ranges = s.functions.flatMap(f => f.ranges).sort((a, b) => b.endOffset - b.startOffset - (a.endOffset - a.startOffset));
    if (ranges.some(r => r.endOffset > text.length)) { all.add(file); continue; }
    const ran = new Uint8Array(text.length);
    for (const r of ranges) ran.fill(r.count > 0 ? 1 : 0, r.startOffset, r.endOffset);
    const set = lines.get(file) ?? new Set(), joined = chars.get(file) ?? new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) joined[i] |= ran[i];
    chars.set(file, joined);
    for (let i = 0, line = 1; i < text.length; i++) {
      if (text[i] === '\n') line++;
      else if (ran[i] && text[i].trim()) set.add(line);
    }
    lines.set(file, set);
  }
  for (const f of all) { lines.delete(f); chars.delete(f); }
  return { lines, chars, all };
}

/** Whether the text a mutant changes on `line` ran (chars from ranLines): the chars between the common start and end of the old and new line, or the
 * char where text is only added. A function header line runs at load, but a default value in it runs only when the function is called. */
export function mutantRan(text, chars, line, newLine) {
  const all = text.split('\n'), old = all[line - 1];
  const start = all.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  let p = 0;
  while (p < old.length && old[p] === newLine[p]) p++;
  let e = old.length, n = newLine.length;
  while (e > p && n > p && old[e - 1] === newLine[n - 1]) { e--; n--; }
  return chars.subarray(start + p, start + Math.max(e, p + 1)).some(Boolean);
}

/** The test command narrowed to the tests of one name or a list of names: {cmd, whole} (whole: the runner cannot filter, so the whole file runs). */
export function filterCmd(cmd, name) {
  const names = [name].flat(), res = names.map(n => `${namePattern(n)}$`);
  if (NODE_TEST.test(cmd)) return { cmd: cmd.replace(/(\s--test)(?=\s|$)/, t => `${t} ${res.map(re => shq(`--test-name-pattern=${re}`)).join(' ')}`), whole: false };
  if (/\b(vitest|jest)\b/.test(cmd)) return { cmd: `${cmd} -t ${shq(res.join('|'))}`, whole: false };
  if (/\bpytest\b/.test(cmd)) return { cmd: `${cmd} -k ${shq(names.join(' or '))}`, whole: false };
  return { cmd, whole: true };
}

const outcome = r => (typeof r === 'string' ? { result: r } : r);
// a report entry names the test: the same name, (pytest) the name with its [parameters], or a run of a template name
const named = (r, name) => r.name.replace(/\[.*\]$/s, '') === name || new RegExp(`^${namePattern(name)}$`, 's').test(r.name);

/**
 * added: [{file, name, line}]; mutation: a mutation Result ({mutants: [{id, file, line, result, by, byTest?}]}); runFile(mutant | null, testFile, slot, names) ->
 * {results: [{name, status}] | null, ran?(mutant): try it, reached?(mutant): the test ran it} runs the file with a per-test report, narrowed to the added tests that still need a kill when the runner
 * can filter by name (null results: the runner has no report this check reads); runOne(mutant | null, testFile,
 * testName, slot) -> 'fail' | 'pass' | {result, note} runs one test by name. A null mutant is the run with no mutant (the test must pass). slot: the
 * worker, 0 to jobs-1. reaches(testFile, sourceFile): whether the test file's imports reach the source (default: every source). jobs: workers (default:
 * all cores). Without runFile every test runs alone by name. -> {findings, notes}
 */
export async function killCheck({ added, mutation, runFile, runOne, reaches = () => true, jobs = availableParallelism() }) {
  const killed = (mutation?.mutants || []).filter(m => m.result === 'killed');
  const notes = new Set(), findings = new Map();
  const finding = (t, message) => findings.set(t, { check: 'Kill', file: t.file, line: t.line, message, fix: FIX });
  const ran = (t, e) => finding(t, `${t.name} could not run for the kill check: ${e.message}`);
  // ADR 0028 Kill: a test that reached no killed mutant (none on a line it ran, or none at all) is noted, not flagged
  const unreached = new Set(), noReach = t => unreached.add(t); // listed in the order of added at the end: the runs end in any order
  const files = new Map();
  for (const t of added) {
    if (killed.some(m => m.by === t.file && m.byTest === t.name)) continue;
    if (!files.has(t.file)) {
      const mine = killed.filter(m => reaches(t.file, m.file));
      files.set(t.file, { file: t.file, tests: [], list: [...mine.filter(m => m.by === t.file), ...mine.filter(m => m.by !== t.file)] });
    }
    files.get(t.file).tests.push(t);
  }
  const lone = []; // tests that run alone by name
  const whole = []; // {file, list, pending: Set of tests, next}

  // a test alone by name: no mutant (it must pass), then each mutant until one fails
  const alone = t => async slot => {
    const { list } = files.get(t.file);
    const call = async m => { const r = outcome(await runOne(m, t.file, t.name, slot)); if (r.note) notes.add(r.note); return r.result; };
    try {
      if (await call(null) !== 'pass') return finding(t, `${t.name} fails with no mutant applied, so a failure on a mutant proves nothing`);
      for (const m of list) if (await call(m) === 'fail') return null;
    } catch (e) {
      return ran(t, e);
    }
    return finding(t, `${t.name} kills none of the ${list.length} killed mutants of the sources its file imports`);
  };
  // the run of a whole file with no mutant: tests it names and passes go on as whole-file tests, the rest run alone
  const baseline = f => async slot => {
    let r;
    try { r = await runFile(null, f.file, slot, f.tests.map(t => t.name)); } catch (e) { for (const t of f.tests) ran(t, e); return; }
    if (!r.results) { notes.add(`${f.file}: no per-test results from this runner, so each added test ran alone by name`); lone.push(...f.tests); return; }
    const pending = new Set();
    for (const t of f.tests) {
      const mine = r.results.filter(x => named(x, t.name));
      if (!mine.length) lone.push(t);
      else if (mine.some(x => x.status === 'failed')) finding(t, `${t.name} fails with no mutant applied, so a failure on a mutant proves nothing`);
      else if (!mine.some(x => x.status === 'passed')) notes.add(`${f.file}: ${t.name} was skipped in the run, so the kill check could not check it`);
      else pending.add(t);
    }
    // a mutant on a line the tests did not run cannot fail them: with coverage, only the mutants on lines that ran are tried
    if (pending.size) whole.push({ ...f, all: f.list, covered: !!r.ran, list: r.ran ? f.list.filter(m => r.ran(m)) : f.list, pending, next: 0 });
  };
  // one mutant against a whole file: each pending test that failed has a kill
  const mutantRun = (w, m) => async slot => {
    let r;
    try { r = await runFile(m, w.file, slot, [...w.pending].map(t => t.name)); } catch (e) { for (const t of w.pending) ran(t, e); w.pending.clear(); return; }
    for (const t of [...w.pending]) if (r.results.some(x => named(x, t.name) && x.status === 'failed')) w.pending.delete(t);
  };

  for (const f of files.values()) if (!f.list.length) for (const t of f.tests) noReach(t);
  const live = [...files.values()].filter(f => f.list.length);
  if (runFile) await work(live.map(baseline), jobs);
  else lone.push(...live.flatMap(f => f.tests));
  // the whole-file mutant runs, round robin over the files that still have a test with no kill, and the lone tests
  let turn = 0;
  const take = () => {
    const open = whole.filter(w => w.pending.size && w.next < w.list.length);
    if (open.length) { const w = open[turn++ % open.length]; return mutantRun(w, w.list[w.next++]); }
    return lone.length ? alone(lone.shift()) : null;
  };
  await work(take, jobs);
  // a whole-file test with no kill: with coverage, its own run with no mutant tells whether a killed mutant sat on a line it ran
  const none = (w, t) => finding(t, `${t.name} kills none of the ${w.all.length} killed mutants of the sources its file imports`);
  const reach = (w, t) => async slot => {
    let r;
    try { r = await runFile(null, w.file, slot, [t.name]); } catch (e) { return ran(t, e); }
    const reached = r.reached ?? r.ran;
    return w.all.some(m => reached(m)) ? none(w, t) : noReach(t);
  };
  await work(whole.flatMap(w => [...w.pending].map(t => (w.covered ? reach(w, t) : async () => none(w, t)))), jobs);
  for (const t of added) if (unreached.has(t)) notes.add(`${t.file}:${t.line} ${t.name}: no mutant on the lines it ran; not checked by Kill`);
  return { findings: added.filter(t => findings.has(t)).map(t => findings.get(t)), notes: [...notes] };
}

// jobs workers, each with its slot number, run units until there are none: units is a list of (slot) => promise, or a function that hands out the next one
async function work(units, jobs) {
  const take = typeof units === 'function' ? units : () => units.shift();
  await Promise.all(Array.from({ length: jobs }, async (_, slot) => { for (let u = take(); u; u = take()) await u(slot); }));
}

/** The mutation skill's modules (MUTATION_DIR, else the sibling folder); throws with the install command when they are missing. */
export async function loadMutation(dir) {
  const at = resolve(dir);
  if (!['proc.mjs', 'mutants.mjs', 'select.mjs'].every(f => existsSync(join(at, f)))) {
    throw new Error(`the mutation skill is not at ${at}: install it next to test-quality (npx skills add PNNutkung/skills --skill mutation) or set MUTATION_DIR`);
  }
  const [proc, mutants, select] = await Promise.all(['proc.mjs', 'mutants.mjs', 'select.mjs'].map(f => import(pathToFileURL(join(at, f)).href)));
  return { proc, mutants, select };
}

/**
 * The default runners: {runFile, runOne, close}. Each worker slot gets its own HEAD tree (one git extract per runner, then a copy per slot), the mutant is
 * written to its line before the run and the line put back after it. runFile runs the whole file with a per-test report (blank.mjs reporterFor), runOne
 * one test by name (or its whole file, with a note). A mutant run gets the heap cap (capHeap). repo: the repo; testCmd: the command with {file};
 * mutation: loadMutation's modules; timeout: seconds per run. close() removes the trees.
 */
export function makeRunner({ repo, testCmd, mutation, head = 'HEAD', env = process.env, timeout = 120 }) {
  const cache = new Map(), trees = new Map(), lines = new Map();
  const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'tq-kill-'))); // V8 coverage names real paths (macOS: /var is /private/var)
  const { NODE_TEST_CONTEXT, ...base } = env;
  void NODE_TEST_CONTEXT;
  const runEnv = { ...base, PYTHONDONTWRITEBYTECODE: '1' };
  const treeOf = slot => {
    if (!trees.has(slot)) {
      const tree = join(scratch, `tree-${slot}`);
      trees.set(slot, mutation.proc.extract(repo, head, tree, cache).then(() => {
        for (const l of LINKS) if (existsSync(join(repo, l))) symlinkSync(join(repo, l), join(tree, l));
        return tree;
      }));
    }
    return trees.get(slot);
  };
  // the mutant's new line at head (null: it is not on its line), from the text of its file
  const newLineOf = (mutant, text) => {
    if (!lines.has(mutant.id)) lines.set(mutant.id, mutation.mutants.generateMutants(mutant.file, text, [mutant.line]).find(x => x.id === mutant.id)?.newLine ?? null);
    return lines.get(mutant.id);
  };
  // the command run in the slot's tree with the mutant on its line; the original text is back when it returns
  const inTree = async (mutant, file, slot, cmd, more = {}) => {
    const tree = await treeOf(slot);
    if (!existsSync(join(tree, file))) throw new Error(`${file} is not in ${head}: commit it first`);
    if (!mutant) return runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd: tree, env: { ...runEnv, ...more }, timeout });
    const path = join(tree, mutant.file);
    const text = readFileSync(path, 'utf8');
    const line = newLineOf(mutant, text);
    if (line === null) throw new Error(`mutant ${mutant.id} is not on ${mutant.file}:${mutant.line} at ${head}`);
    const next = text.split('\n');
    next[mutant.line - 1] = line;
    writeFileSync(path, next.join('\n'));
    try {
      return await runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd: tree, env: capHeap(runEnv), timeout });
    } finally {
      writeFileSync(path, text);
    }
  };
  const runFile = async (mutant, file, slot, names) => {
    const out = join(scratch, `report-${slot}`), cov = join(scratch, `cov-${slot}`);
    const { cmd, format } = reporterFor(names ? filterCmd(testCmd, names).cmd : testCmd, out);
    if (!format) return { results: null };
    rmSync(out, { force: true });
    const covered = !mutant && NODE_TEST.test(testCmd);
    if (covered) { rmSync(cov, { recursive: true, force: true }); mkdirSync(cov); }
    await inTree(mutant, file, slot, cmd, covered ? { NODE_V8_COVERAGE: cov } : {});
    let results;
    try { results = testResults(readFileSync(out, 'utf8'), format); } catch { results = []; }
    if (!covered) return { results };
    const tree = await treeOf(slot);
    const docs = readdirSync(cov).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(join(cov, f), 'utf8')));
    const text = f => (existsSync(join(tree, f)) ? readFileSync(join(tree, f), 'utf8') : null);
    const { chars, all } = ranLines(docs, tree, text);
    // a mutant not on its line counts as run: its run then says so
    const point = m => { const t = text(m.file), line = newLineOf(m, t); return line === null || mutantRan(t, chars.get(m.file), m.line, line); };
    // ran: the mutant may matter, so it is tried; reached: the test ran the text it changes (a node test imports no Python file: never reached)
    const reached = m => V8_FILE.test(m.file) && (all.has(m.file) || (chars.has(m.file) && point(m)));
    return { results, ran: m => !V8_FILE.test(m.file) || reached(m), reached };
  };
  // a runner that cannot pick a test by name runs the same whole file for each test of it: that run is made once per mutant and file
  const wholeRuns = new Map();
  const runOne = async (mutant, file, name, slot) => {
    const { cmd, whole } = filterCmd(testCmd, name);
    const key = `${mutant?.id ?? ''}\n${file}`;
    if (whole && !wholeRuns.has(key)) wholeRuns.set(key, inTree(mutant, file, slot, cmd));
    const r = await (whole ? wholeRuns.get(key) : inTree(mutant, file, slot, cmd));
    return { result: r.exit === 0 ? 'pass' : 'fail', ...(whole && { note: `${file}: the runner cannot pick one test by name, so the whole file ran for each test` }) };
  };
  const close = async () => {
    for (const t of trees.values()) await t.then(() => {}, () => {});
    for (const src of cache.values()) await src.then(d => rmSync(d, { recursive: true, force: true }), () => {});
    rmSync(scratch, { recursive: true, force: true });
  };
  return { runFile, runOne, close };
}
