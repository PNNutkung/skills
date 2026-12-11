// The per-test kill check of the test-quality guard (ADR 0028 A24, DoD Kill): killCheck({added, mutation, runOne}) gives a Kill finding for each added
// test that kills none of the killed mutants of the sources its file imports. The mutation engine records only the test FILE that killed a mutant (`by`),
// so a test with no kill on record by name runs alone against those mutants until one fails. runOne is injected; makeRunOne builds the default one, which
// extracts HEAD into a temp tree (the mutation skill's proc.extract), applies the mutant and runs the test with a name filter.
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runShell, shq } from './blank.mjs';

const FIX = 'assert on the result the code under test gives, so that a change to that code makes the test fail; or remove the test';
const LINKS = ['node_modules', '.venv', 'venv'];
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The test command narrowed to one test by name: {cmd, whole} (whole: the runner cannot filter, so the whole file runs). */
export function filterCmd(cmd, name) {
  const re = `${escapeRe(name)}$`;
  if (/\bnode\b[^|;&]*\s--test(\s|$)/.test(cmd)) return { cmd: cmd.replace(/(\s--test)(?=\s|$)/, t => `${t} ${shq(`--test-name-pattern=${re}`)}`), whole: false };
  if (/\b(vitest|jest)\b/.test(cmd)) return { cmd: `${cmd} -t ${shq(re)}`, whole: false };
  if (/\bpytest\b/.test(cmd)) return { cmd: `${cmd} -k ${shq(name)}`, whole: false };
  return { cmd, whole: true };
}

async function pool(items, n, fn) {
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } }));
  return out;
}

const outcome = r => (typeof r === 'string' ? { result: r } : r);

/**
 * added: [{file, name, line}]; mutation: a mutation Result ({mutants: [{id, file, line, result, by, byTest?}]}); runOne(mutant | null, testFile, testName)
 * -> 'fail' | 'pass' | {result, note}: null runs the test with no mutant (it must pass). reaches(testFile, sourceFile): whether the test file's imports
 * reach the source (default: every source). jobs: tests checked at once (default: all cores). -> {findings, notes}
 */
export async function killCheck({ added, mutation, runOne, reaches = () => true, jobs = availableParallelism() }) {
  const killed = (mutation?.mutants || []).filter(m => m.result === 'killed');
  const notes = new Set();
  const finding = (t, message) => ({ check: 'Kill', file: t.file, line: t.line, message, fix: FIX });
  const call = async (m, t) => {
    const r = outcome(await runOne(m, t.file, t.name));
    if (r.note) notes.add(r.note);
    return r.result;
  };
  const one = async t => {
    if (killed.some(m => m.by === t.file && m.byTest === t.name)) return null;
    const mine = killed.filter(m => reaches(t.file, m.file));
    const list = [...mine.filter(m => m.by === t.file), ...mine.filter(m => m.by !== t.file)];
    if (!list.length) return finding(t, `${t.name} has no killed mutant of a source its file imports to kill`);
    try {
      if (await call(null, t) !== 'pass') return finding(t, `${t.name} fails with no mutant applied, so a failure on a mutant proves nothing`);
      for (const m of list) if (await call(m, t) === 'fail') return null;
    } catch (e) {
      return finding(t, `${t.name} could not run for the kill check: ${e.message}`);
    }
    return finding(t, `${t.name} kills none of the ${list.length} killed mutants of the sources its file imports`);
  };
  const findings = (await pool(added, jobs, one)).filter(Boolean);
  return { findings, notes: [...notes] };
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
 * The default runOne: a fresh HEAD tree per call (one git extract per runner, then copies), the mutant applied to its line, and the test run alone by
 * name (or its whole file, with a note). repo: the repo; testCmd: the command with {file}; mutation: loadMutation's modules. close() removes the cache.
 */
export function makeRunOne({ repo, testCmd, mutation, head = 'HEAD', env = process.env, timeout = 120 }) {
  const cache = new Map();
  const scratch = mkdtempSync(join(tmpdir(), 'tq-kill-'));
  const { NODE_TEST_CONTEXT, ...runEnv } = env;
  void NODE_TEST_CONTEXT;
  const runOne = async (mutant, file, name) => {
    const tree = mkdtempSync(join(scratch, 'tree-'));
    try {
      await mutation.proc.extract(repo, head, tree, cache);
      for (const l of LINKS) if (existsSync(join(repo, l))) symlinkSync(join(repo, l), join(tree, l));
      if (!existsSync(join(tree, file))) throw new Error(`${file} is not in ${head}: commit it first`);
      if (mutant) {
        const path = join(tree, mutant.file);
        const text = readFileSync(path, 'utf8');
        const m = mutation.mutants.generateMutants(mutant.file, text, [mutant.line]).find(x => x.id === mutant.id);
        if (!m) throw new Error(`mutant ${mutant.id} is not on ${mutant.file}:${mutant.line} at ${head}`);
        const lines = text.split('\n');
        lines[m.line - 1] = m.newLine;
        writeFileSync(path, lines.join('\n'));
      }
      const { cmd, whole } = filterCmd(testCmd, name);
      const r = await runShell(cmd.replaceAll('{file}', () => shq(file)), { cwd: tree, env: { ...runEnv, PYTHONDONTWRITEBYTECODE: '1' }, timeout });
      return { result: r.exit === 0 ? 'pass' : 'fail', ...(whole && { note: `${file}: the runner cannot pick one test by name, so the whole file ran for each test` }) };
    } finally {
      rmSync(tree, { recursive: true, force: true });
    }
  };
  runOne.close = async () => {
    for (const src of cache.values()) await src.then(d => rmSync(d, { recursive: true, force: true }), () => {});
    rmSync(scratch, { recursive: true, force: true });
  };
  return runOne;
}
