#!/usr/bin/env node
// The test-quality CLI (ADR 0028 Interface): `check` runs the stages on the tests a branch adds or edits and on its changed source lines, and prints one
// JSON line {ok, findings, skipped, notChecked, notes, branch: {pct, min}, condition: {total, ran}}. stderr lists each finding as `TQ <check> <file>:<line> <message>; fix: <fix>`.
// Exit 0 pass, 1 findings, 2 usage error.
//   node skills/test-quality/tq.mjs check --repo <dir> --base <ref> --test-cmd '<cmd with {file}>' --cover-cmd '<cmd writing {out}>'
//     [--stage static,branch,condition,blank,kill] [--mutation <mutation.json>] [--branch-min N] [--adr <file>]...
// The cover command runs once (for branch and condition, ADR 0052) in the repo with {out} = a temp lcov path and {files} = the changed test files. The ADRs are the --adr files, else every
// docs/adr/*.md whose front-matter `touches` globs match a changed file; their DoD item ids and answer ids are the valid allow ids.
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tagsAt, validIds } from './allow.mjs';
import { branchFindings, ignoreComments, noDataTags } from './branch.mjs';
import { blankRun, dropTemp, inScope, isE2e, runShell, shq, tempDir } from './blank.mjs';
import { caseCounts, conditionFindings, conditionsOf, readReports } from './conditions.mjs';
import { keptTests } from './kept.mjs';
import { killCheck, loadMutation, makeRunner } from './kill.mjs';
import { parseTests, tokenize } from './parse.mjs';
import { baseTexts, editedLines, isSourceFile, langOf, selectChanges } from './select.mjs';
import { checkStatic } from './static.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const STAGES = ['static', 'branch', 'condition', 'blank', 'kill'];
const VALUE_FLAGS = { '--repo': 'repo', '--base': 'base', '--test-cmd': 'testCmd', '--cover-cmd': 'coverCmd', '--stage': 'stage', '--mutation': 'mutation', '--branch-min': 'branchMin' };
const USAGE = "usage: tq.mjs check --repo <dir> --base <ref> --test-cmd '<cmd {file}>' --cover-cmd '<cmd {out}>' [--stage static,branch,condition,blank,kill] [--mutation <mutation.json>] [--branch-min N] [--adr <file>]...";
const SKIP_REASON = { e2e: 'e2e: dynamic checks skipped' };
const JS_TRY = ['', '.mjs', '.js', '.cjs', '.ts', '.tsx', '.jsx', '.mts', '.cts', '/index.mjs', '/index.js', '/index.ts'];

export class UsageError extends Error {
  constructor(message) { super(message); this.name = 'UsageError'; }
}
const usage = msg => { throw new UsageError(`${msg}; ${USAGE}`); };

/** argv (after the script) -> the options; throws UsageError naming the flag. */
export function parseArgs(argv) {
  if (argv[0] !== 'check') usage(`the command must be check, got ${argv[0] ?? 'nothing'}`);
  const o = { repo: '.', adr: [] };
  for (let i = 1; i < argv.length; i++) {
    const flag = argv[i];
    if (flag !== '--adr' && !VALUE_FLAGS[flag]) usage(`unknown flag ${flag}`);
    if (i + 1 >= argv.length) usage(`${flag} needs a value`);
    const v = argv[++i];
    if (flag === '--adr') o.adr.push(v); else o[VALUE_FLAGS[flag]] = v;
  }
  if (!o.base) usage('--base <ref> is required');
  const stages = o.stage === undefined ? ['static', 'branch', 'condition', 'blank', ...(o.mutation ? ['kill'] : [])] : o.stage.split(',').filter(Boolean);
  delete o.stage;
  for (const s of stages) if (!STAGES.includes(s)) usage(`unknown stage ${s} (stages: ${STAGES.join(', ')})`);
  o.stages = new Set(stages);
  const covers = ['branch', 'condition'].find(s => o.stages.has(s));
  if (covers && !o.coverCmd?.includes('{out}')) usage(o.coverCmd ? 'the --cover-cmd command must write lcov to {out}' : `the ${covers} stage needs --cover-cmd '<cmd writing {out}>'`);
  if ((o.stages.has('blank') || o.stages.has('kill')) && !o.testCmd?.includes('{file}')) usage(o.testCmd ? 'the --test-cmd command must contain {file}' : 'the blank and kill stages need --test-cmd \'<cmd with {file}>\'');
  if (o.stages.has('kill') && !o.mutation) usage('the kill stage needs --mutation <mutation.json> (the mutation gate result)');
  if (o.branchMin === undefined) o.branchMin = 100;
  else if (/^\d+$/.test(o.branchMin) && Number(o.branchMin) <= 100) o.branchMin = Number(o.branchMin);
  else usage(`--branch-min must be a whole number 0-100, got ${o.branchMin}`);
  return o;
}

/** A touches glob -> RegExp over repo paths: ** crosses folders, * and ? stay inside one. */
export function globRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') { i++; if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*'; } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

const touchesOf = text => {
  const fm = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!fm) return [];
  const block = /^touches:\s*\n((?:\s+-\s.*\n?)*)/m.exec(fm[1]);
  return block ? [...block[1].matchAll(/-\s*(['"]?)(.+?)\1\s*$/gm)].map(m => m[2]) : [];
};

/** The ADRs in <repo>/docs/adr whose front-matter touches match one of the files: [{path, text}]. */
export function adrsFor(repo, files) {
  const dir = join(repo, 'docs', 'adr');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(n => n.endsWith('.md')).sort().map(n => ({ path: `docs/adr/${n}`, text: readFileSync(join(dir, n), 'utf8') }))
    .filter(a => { const globs = touchesOf(a.text).map(globRe); return files.some(f => globs.some(g => g.test(f))); });
}

const insideRepo = (repo, p) => p.startsWith(repo + sep);
const readSource = (repo, rel) => (isSourceFile(rel) && langOf(rel) ? readFileSync(join(repo, rel), 'utf8') : null);

function resolveImport(repo, file, spec, lang) {
  const tries = lang === 'py'
    ? (() => {
      const dots = /^\.*/.exec(spec)[0].length;
      const parts = spec.slice(dots).split('.').filter(Boolean);
      const from = dots ? resolve(repo, dirname(file), ...Array(dots - 1).fill('..')) : repo;
      return [join(from, ...parts) + '.py', join(from, ...parts, '__init__.py')];
    })()
    : spec.startsWith('.') ? JS_TRY.map(s => resolve(repo, dirname(file), spec) + s) : [];
  for (const p of tries) {
    if (!insideRepo(repo, p) || !existsSync(p)) continue;
    try { if (readdirSync(p)) continue; } catch { /* a file */ }
    return p.slice(repo.length + 1).split(sep).join('/');
  }
  return null;
}

/** {spec: {NAME: value}} of the literal constants of the source modules the parsed test file imports (relative JS imports, Python module imports). */
export function sourceConstsOf(repo, file, parsed) {
  const out = {};
  const lang = parsed.lang === 'py' ? 'py' : 'js';
  for (const im of parsed.imports) {
    const rel = resolveImport(repo, file, im.spec, lang);
    const text = rel && readSource(repo, rel);
    if (text === null || text === undefined) continue;
    out[im.spec] = Object.fromEntries(parseTests(text, langOf(rel)).consts.map(c => [c.name, c.value]));
  }
  return out;
}

async function pool(items, n, fn) {
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } }));
  return out;
}

/** The cases of the changed conditions (ADR 0052) from the run counts of the cover command in dir: -> { findings, notes, total, ran }. */
function conditionStage({ repo, texts, changed, allow, dir }) {
  const isJs = t => t.lang !== 'py', reports = readReports(dir, texts.filter(isJs).map(t => join(repo, t.file)));
  const out = { findings: [], notes: [], total: 0, ran: 0 };
  for (const { file, text, lang } of texts) {
    const got = reports.get(join(repo, file)) ?? [];
    if (got.length && got.every(r => r === null)) { out.notes.push(`${file}: single conditions were not counted (a tool changed the code before it ran, so the counts do not fit the file); its branch records are checked`); continue; }
    if (!got.length) { out.notes.push(`${file}: single conditions were not counted (only Node gives the counts); its branch records are checked`); continue; }
    const cases = conditionsOf(text, changed.get(file), lang), counts = caseCounts(cases, got), parsed = tokenize(text, lang);
    const tags = [...new Set(cases.map(c => c.line))].flatMap(line => tagsAt(parsed, line).map(t => ({ ...t, line })));
    const r = conditionFindings({ file, cases, counts, allow, tags });
    out.findings.push(...r.findings);
    out.notes.push(...r.notes);
    out.total += cases.length;
    out.ran += counts.filter(n => n > 0).length;
  }
  return out;
}

/** The stages that read the one run of the cover command: -> { branch, condition }, each only when its stage is on. */
async function coverStages({ repo, o, sel, allow, env, signal }) {
  const on = s => o.stages.has(s);
  if (!sel.sources.size) return { ...(on('branch') && { branch: { pct: 100, findings: [] } }), ...(on('condition') && { condition: { findings: [], notes: [], total: 0, ran: 0 } }) };
  const tmp = tempDir('tq-cover-');
  try {
    const out = join(tmp, 'lcov.info'), counts = join(tmp, 'v8');
    const cmd = o.coverCmd.replaceAll('{out}', () => shq(out)).replaceAll('{files}', () => sel.tests.map(t => shq(t.file)).join(' '));
    await runShell(cmd, { cwd: repo, env: on('condition') ? { ...env, NODE_V8_COVERAGE: counts } : env, timeout: 600, signal });
    const lcov = existsSync(out) ? readFileSync(out, 'utf8') : '';
    const texts = [...sel.sources.keys()].map(file => ({ file, text: readFileSync(join(repo, file), 'utf8'), lang: langOf(file) }));
    const ignores = texts.flatMap(({ file, text, lang }) => ignoreComments(text, lang).map(ig => ({ ...ig, file })));
    const noData = texts.flatMap(({ file, text, lang }) => noDataTags(text, lang).map(t => ({ ...t, file })));
    return {
      ...(on('branch') && { branch: branchFindings({ lcov, changed: sel.sources, min: o.branchMin, ignores, noData, allow }) }),
      ...(on('condition') && { condition: conditionStage({ repo, texts, changed: sel.sources, allow, dir: counts }) }),
    };
  } finally {
    dropTemp(tmp);
  }
}

/** reaches(testFile, sourceFile) from the mutation skill's import graph (select.testsFor): whether the test file's imports reach the source. */
export const reachesWith = (select, repo, cache = new Map()) => (test, src) => select.testsFor(src, [test], repo, cache).includes(test);

/** The added tests the kill stage runs -> {added, notes}. Left out with a note: a test with a valid `allow: Kill <id>` tag (A31), and an old test that
 * checks the same as before (kept.mjs). files: [{file, parsed, lines, before}], before: parseTests of the file at the merge base (null or missing: a new file). */
export function killTargets(files, allow) {
  const added = [], notes = [];
  for (const f of files) {
    const kept = keptTests(f.before, f.parsed);
    for (const t of f.parsed.tests.filter(x => inScope(x, f.lines))) {
      const tag = tagsAt(f.parsed, t.start).find(g => g.check.toLowerCase() === 'kill' && allow.has(g.id));
      if (tag) notes.push(`${f.file}:${t.line} ${t.name}: not checked by Kill (allow: Kill ${tag.id})`);
      else if (kept.has(t)) notes.push(`${f.file}:${t.line} ${t.name}: an old test that checks the same as before; not checked by Kill`);
      else added.push({ file: f.file, name: t.name, line: t.line });
    }
  }
  return { added, notes };
}

async function killStage({ repo, o, files, env, mutationDir, allow, signal }) {
  const mutation = await loadMutation(mutationDir);
  let result;
  try { result = JSON.parse(readFileSync(o.mutation, 'utf8')); } catch (e) { throw new UsageError(`--mutation ${o.mutation}: ${e.message}`); }
  const old = baseTexts({ repo, base: o.base, files: files.map(f => f.file) });
  const { added, notes: leftOut } = killTargets(files.map(f => ({ ...f, before: old.has(f.file) ? parseTests(old.get(f.file), f.lang) : null })), allow);
  const cache = new Map();
  const reaches = reachesWith(mutation.select, repo, cache);
  const { runFile, runOne, close } = makeRunner({ repo, testCmd: o.testCmd, mutation, env, signal });
  try {
    const k = await killCheck({ added, mutation: result, runFile, runOne, reaches });
    return { ...k, notes: [...leftOut, ...k.notes] };
  } finally { await close(); }
}

/** The CLI as a function: -> {code, out (the JSON object), lines (stderr lines)}. deps: cwd, env (MUTATION_DIR: the mutation skill folder), signal (an AbortSignal: it ends the
 * command that runs and starts no other one; the result then says nothing about the tests). */
export async function main(argv, { cwd = process.cwd(), env = process.env, signal } = {}) {
  try {
    cwd = realpathSync(cwd);
    const o = parseArgs(argv);
    let repo;
    try { repo = realpathSync(resolve(cwd, o.repo)); } catch { throw new UsageError(`--repo ${o.repo} does not exist`); }
    let sel;
    try { sel = selectChanges({ repo, base: o.base }); } catch (e) { throw new UsageError(e.message); }
    if (o.mutation) o.mutation = resolve(cwd, o.mutation);
    const changedFiles = [...sel.tests.map(t => t.file), ...sel.sources.keys()];
    const adrTexts = o.adr.length
      ? o.adr.map(p => { try { return readFileSync(resolve(cwd, p), 'utf8'); } catch { throw new UsageError(`--adr ${p} cannot be read`); } })
      : adrsFor(repo, changedFiles).map(a => a.text);
    const allow = validIds(adrTexts);
    const { NODE_TEST_CONTEXT, ...runEnv } = env;
    void NODE_TEST_CONTEXT;

    const findings = [], skipped = [], notes = [];
    const files = sel.tests.map(t => {
      const parsed = parseTests(readFileSync(join(repo, t.file), 'utf8'), t.lang);
      return { ...t, lines: editedLines(t.lines, t.gaps, parsed.tests), parsed }; // a test whose asserts were deleted is edited too
    });
    if (o.stages.has('static')) {
      for (const f of files) findings.push(...checkStatic({ file: f.file, parsed: f.parsed, changed: f.lines, sourceConsts: sourceConstsOf(repo, f.file, f.parsed), allow }));
    }
    let branch = { pct: null, min: o.branchMin }, condition = { total: null, ran: null };
    if (o.stages.has('branch') || o.stages.has('condition')) {
      const c = await coverStages({ repo, o, sel, allow, env: runEnv, signal });
      if (c.branch) { branch = { pct: c.branch.pct, min: o.branchMin }; findings.push(...c.branch.findings); }
      if (c.condition) { condition = { total: c.condition.total, ran: c.condition.ran }; findings.push(...c.condition.findings); notes.push(...c.condition.notes); }
    }
    const runnable = files.filter(f => !(isE2e(f.parsed) && skipped.push({ file: f.file, reason: SKIP_REASON.e2e }))); // listed with any stage: e2e files never take the dynamic ones
    if (o.stages.has('blank')) {
      const runs = await pool(runnable, availableParallelism(), f => blankRun({ repo, file: f.file, lang: f.lang, testCmd: o.testCmd, changed: f.lines, env: runEnv, allow, signal }));
      runs.forEach((r, i) => {
        if (r.skipped) skipped.push({ file: runnable[i].file, reason: `blank: ${r.reason}` });
        else { findings.push(...r.findings); if (r.note) notes.push(`${runnable[i].file}: ${r.note}`); }
      });
    }
    if (o.stages.has('kill')) {
      const k = await killStage({ repo, o, files: runnable, env: runEnv, mutationDir: env.MUTATION_DIR || join(HERE, '..', 'mutation'), allow, signal });
      findings.push(...k.findings);
      notes.push(...k.notes);
    }
    findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.check.localeCompare(b.check));
    const out = { ok: !findings.length, findings, skipped, notChecked: sel.notChecked, notes, branch, condition };
    const lines = findings.map(f => `TQ ${f.check} ${f.file}:${f.line} ${f.message}; fix: ${f.fix}`);
    return { code: findings.length ? 1 : 0, out, lines };
  } catch (e) {
    if (e instanceof UsageError || /mutation skill is not at/.test(e.message)) return { code: 2, out: { ok: false, error: e.message }, lines: [`TQ usage: ${e.message}`] };
    throw e;
  }
}

/** Runs main on argv, prints the JSON line and the finding lines; -> the exit code. */
export async function cli(argv) {
  const r = await main(argv);
  for (const l of r.lines) process.stderr.write(`${l}\n`);
  process.stdout.write(`${JSON.stringify(r.out)}\n`);
  return r.code;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = await cli(process.argv.slice(2));
