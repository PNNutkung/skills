// The per-test kill check of the test-quality guard (ADR 0028 A24, DoD Kill): killCheck({added, mutation, runFile, runOne}) gives a Kill finding for each
// added test that kills none of the killed mutants of the sources its file imports. The mutation engine records only the test FILE that killed a mutant
// (`by`), so each test file with added tests runs whole, with a per-test report (JUnit or jest JSON), once with no mutant and then once per mutant, the
// mutants its own file killed first: every added test that fails in a run has a kill, and the file stops once each one has. The mutants of all files go to
// `jobs` workers at once, each with its own HEAD tree (the mutation skill's proc.extract, once per worker) where a mutant is written and undone around the
// run. A test the report does not name, or a runner with no report this check reads, falls back to the test run alone by name (runOne). makeRunner builds
// both runners; a mutant run gets a heap cap in NODE_OPTIONS, so a mutant that allocates without end dies (and fails) instead of filling the machine.
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { reporterFor, runShell, shq } from './blank.mjs';
import { testResults } from './results.mjs';

const FIX = 'assert on the result the code under test gives, so that a change to that code makes the test fail; or remove the test';
const LINKS = ['node_modules', '.venv', 'venv'];
export const HEAP_MB = 4096;
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** env with a V8 heap cap of HEAP_MB in NODE_OPTIONS, unless NODE_OPTIONS already sets one. */
export const capHeap = env => (/--max-old-space-size/.test(env.NODE_OPTIONS ?? '') ? env
  : { ...env, NODE_OPTIONS: [env.NODE_OPTIONS, `--max-old-space-size=${HEAP_MB}`].filter(Boolean).join(' ') });

/** The test command narrowed to one test by name: {cmd, whole} (whole: the runner cannot filter, so the whole file runs). */
export function filterCmd(cmd, name) {
  const re = `${escapeRe(name)}$`;
  if (/\bnode\b[^|;&]*\s--test(\s|$)/.test(cmd)) return { cmd: cmd.replace(/(\s--test)(?=\s|$)/, t => `${t} ${shq(`--test-name-pattern=${re}`)}`), whole: false };
  if (/\b(vitest|jest)\b/.test(cmd)) return { cmd: `${cmd} -t ${shq(re)}`, whole: false };
  if (/\bpytest\b/.test(cmd)) return { cmd: `${cmd} -k ${shq(name)}`, whole: false };
  return { cmd, whole: true };
}

const outcome = r => (typeof r === 'string' ? { result: r } : r);
// a report entry names the test: the same name, or (pytest) the name with its [parameters]
const named = (r, name) => r.name === name || r.name.replace(/\[.*\]$/s, '') === name;

/**
 * added: [{file, name, line}]; mutation: a mutation Result ({mutants: [{id, file, line, result, by, byTest?}]}); runFile(mutant | null, testFile, slot) ->
 * {results: [{name, status}] | null, note?} runs the whole file (null results: the runner has no report this check reads); runOne(mutant | null, testFile,
 * testName, slot) -> 'fail' | 'pass' | {result, note} runs one test by name. A null mutant is the run with no mutant (the test must pass). slot: the
 * worker, 0 to jobs-1. reaches(testFile, sourceFile): whether the test file's imports reach the source (default: every source). jobs: workers (default:
 * all cores). Without runFile every test runs alone by name. -> {findings, notes}
 */
export async function killCheck({ added, mutation, runFile, runOne, reaches = () => true, jobs = availableParallelism() }) {
  const killed = (mutation?.mutants || []).filter(m => m.result === 'killed');
  const notes = new Set(), findings = new Map();
  const finding = (t, message) => findings.set(t, { check: 'Kill', file: t.file, line: t.line, message, fix: FIX });
  const ran = (t, e) => finding(t, `${t.name} could not run for the kill check: ${e.message}`);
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
    try { r = await runFile(null, f.file, slot); } catch (e) { for (const t of f.tests) ran(t, e); return; }
    if (r.note) notes.add(r.note);
    if (!r.results) { notes.add(`${f.file}: no per-test results from this runner, so each added test ran alone by name`); lone.push(...f.tests); return; }
    const pending = new Set();
    for (const t of f.tests) {
      const mine = r.results.filter(x => named(x, t.name));
      if (!mine.length) lone.push(t);
      else if (mine.some(x => x.status !== 'passed')) finding(t, `${t.name} fails with no mutant applied, so a failure on a mutant proves nothing`);
      else pending.add(t);
    }
    if (pending.size) whole.push({ ...f, pending, next: 0 });
  };
  // one mutant against a whole file: each pending test that failed has a kill
  const mutantRun = (w, m) => async slot => {
    if (!w.pending.size) return;
    let r;
    try { r = await runFile(m, w.file, slot); } catch (e) { for (const t of w.pending) ran(t, e); w.pending.clear(); return; }
    for (const t of [...w.pending]) if ((r.results || []).some(x => named(x, t.name) && x.status === 'failed')) w.pending.delete(t);
  };

  for (const f of files.values()) if (!f.list.length) for (const t of f.tests) finding(t, `${t.name} has no killed mutant of a source its file imports to kill`);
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
  for (const w of whole) for (const t of w.pending) finding(t, `${t.name} kills none of the ${w.list.length} killed mutants of the sources its file imports`);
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
  const scratch = mkdtempSync(join(tmpdir(), 'tq-kill-'));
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
  // the command run in the slot's tree with the mutant on its line; the original text is back when it returns
  const inTree = async (mutant, file, slot, cmd) => {
    const tree = await treeOf(slot);
    if (!existsSync(join(tree, file))) throw new Error(`${file} is not in ${head}: commit it first`);
    if (!mutant) return runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd: tree, env: runEnv, timeout });
    const path = join(tree, mutant.file);
    const text = readFileSync(path, 'utf8');
    if (!lines.has(mutant.id)) lines.set(mutant.id, mutation.mutants.generateMutants(mutant.file, text, [mutant.line]).find(x => x.id === mutant.id)?.newLine ?? null);
    const line = lines.get(mutant.id);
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
  const runFile = async (mutant, file, slot) => {
    const out = join(scratch, `report-${slot}`);
    const { cmd, format } = reporterFor(testCmd, out);
    if (!format) return { results: null };
    rmSync(out, { force: true });
    await inTree(mutant, file, slot, cmd);
    try { return { results: testResults(readFileSync(out, 'utf8'), format) }; } catch { return { results: [] }; }
  };
  const runOne = async (mutant, file, name, slot) => {
    const { cmd, whole } = filterCmd(testCmd, name);
    const r = await inTree(mutant, file, slot, cmd);
    return { result: r.exit === 0 ? 'pass' : 'fail', ...(whole && { note: `${file}: the runner cannot pick one test by name, so the whole file ran for each test` }) };
  };
  const close = async () => {
    for (const t of trees.values()) await t.then(() => {}, () => {});
    for (const src of cache.values()) await src.then(d => rmSync(d, { recursive: true, force: true }), () => {});
    rmSync(scratch, { recursive: true, force: true });
  };
  return { runFile, runOne, close };
}
