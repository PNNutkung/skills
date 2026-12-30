#!/usr/bin/env node
// dev-workflow CLI: one run per piece of work, its step and the gate out of it. Prints one JSON line.
//   open --slug S [--measure]       start at step intake (run folder under ~/.cache/dev-workflow)
//   status [--slug S]               the step and what its gate still needs; with no run folder, resume from repo evidence
//   next [--slug S] [--dod F] [--pr URL] [--pr-body F] [--test-cmd CMD] [--cover-cmd COVER] [--ptdd-run DIR]
//                                   record evidence, then move on only if the gate is open; the PR body must start with
//                                   Why, Expected outcome, If we do nothing, How we know (read through gh, or from F; WORKFLOW_PR_WHY_CHECK_ENABLED).
//                                   Out of tdd, and again out of review with RUN/review.json, it runs the quick checks: the PR body, time per test file, test quality.
//                                   Out of review (ADR 0034) it then runs the mutation engine itself (ADR 0011; WORKFLOW_MUTATION_CHECK_ENABLED, WORKFLOW_MUTATION_SCORE_MIN) on the
//                                   branch's committed source changes since the merge base, with CMD (one test file per run, `{file}`; kept in the run) and the
//                                   equivalent marks of the ptdd run DIR (kept in the run) or RUN/mutation-equivalent.json; the result is RUN/mutation.json.
//                                   A mutant runs against the test files that ran its line (ADR 0042; WORKFLOW_MUTATION_SELECT_MODE=coverage, or imports). Each verdict
//                                   is kept in RUN/mutation.partial.jsonl, so a stopped gate goes on; one gate at a time for each run (RUN/mutation.lock, journal.mjs).
//                                   The test-quality check (ADR 0028; WORKFLOW_TEST_QUALITY_CHECK_ENABLED, WORKFLOW_BRANCH_COVERAGE_MIN) runs through the
//                                   sibling skill (TEST_QUALITY_DIR overrides): static, branch, blank before the mutation gate, kill after it; COVER writes lcov to {out}
//                                   (kept in the run); every finding keeps the step; the result is RUN/test-quality.json. A clean result of the quick checks
//                                   is kept as RUN/quick-checks.json and used again while the commit and the files stay the same (quick.mjs)
//   skip [--slug S] --answer A<n>   skip the current step on the user's saved answer (never dod, verify, retro; a review is skipped in RUN/review.json)
//   tick [--slug S]                 DoD items whose real run passed in verify.md: tick these on the ticket without asking
//   board [--slug S]                render RUN/board.json into RUN/board.md and RUN/board.html (the variants once, in a picker; ADR 0025, 0033);
//                                   WORKFLOW_BOARD_HTML_ENABLED=false prints {"page": null, "subagent": true}: a subagent makes the page as before
//   merge-check [--slug S] [--answer A<n>]
//                                   just before the merge (ADR 0044; WORKFLOW_EARLY_MERGE_ENABLED): may HEAD merge on the choice the user made on the plan page?
//                                   Exit 0: yes, RUN/merge.json names HEAD; exit 1: reasons lists why the user must be asked; --answer: their later yes, for HEAD only
//   close [--slug S]                end the run
// Exit 0 ok, 1 gate closed or refused, 2 usage or flag error. Node 22+, no dependencies.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BASE_REF_NAMES, baseRef } from './branch.mjs';
import { FLAG, FlagError, readFlags } from './flags.mjs';
import { lockOf, lockRun, newKey, openJournal, readJournal } from './journal.mjs';
import { mergeCheck } from './merge.mjs';
import { QUICK_FILE, envSha, quickKey, readQuick } from './quick.mjs';
import { SLUG_RE, currentBranch, evidence, factsStore, keepPlan, openRuns, readState, repoRoot, runDir, runsOf, writeState } from './io.mjs';
import { TEST_FILE } from './review.mjs';
import { STEPS, advance, gate, inferStep, skip } from './steps.mjs';
import { checkBoard } from './check.mjs';

class Usage extends Error {}
const HERE = dirname(fileURLToPath(import.meta.url));
const COMMANDS = ['open', 'status', 'next', 'skip', 'tick', 'board', 'merge-check', 'close'];
// The shared page renderer at the plugin root (ADR 0025); installed alone, board says so and the subagent makes the page.
// The CI time caps at the plugin root (rules/checks/test-time.mjs, retro P3); installed alone, the time check says it did not run.
/** The module at href, or null when it is not there (a skill installed alone has no rules/ folder). */
export async function optionalModule(href) {
  try { return await import(href); } catch { return null; }
}
const reviewPage = await optionalModule(new URL('../review-page/page.mjs', import.meta.url).href);
const TEST_TIME = new URL('../../rules/checks/test-time.mjs', import.meta.url);
const testTime = await optionalModule(TEST_TIME.href);

/** board.json -> the Markdown of the concept board (for the agents; the page shows the variants once, in its picker). */
export function boardMarkdown(b) {
  const lines = [`# Concept board: ${b.slug ?? ''}`.trim(), '', b.concept, ''];
  if (b.diagram) lines.push('```mermaid', b.diagram, '```', '');
  lines.push(`## ${b.question}`, '');
  for (const v of b.variants) {
    lines.push(`### ${v.id}: ${v.title}${v.id === b.recommended ? ' (recommended)' : ''}`, '', ...v.pros.map(p => `- + ${p}`), ...v.cons.map(c => `- - ${c}`), '');
  }
  return lines.join('\n');
}

const WHY_KEYS = ['source', 'doing', 'why', 'gain', 'reason'];

/** What the page shows (ADR 0033, Board): the concept and the diagram, then the variants once, in the picker; all from the copy the reader gets. */
function boardView(b, copyText, L) {
  let c;
  try { c = JSON.parse(copyText); } catch (e) { return { errors: [`the board copy: ${e.message}`] }; }
  const checked = checkBoard(c);
  if (!checked.ok) return { errors: checked.errors.map(e => `the board copy: ${e}`) };
  const shape = x => `${x.question} with ${x.variants.map(v => v.id).join(', ')}, recommended ${x.recommended}`;
  if (shape(c) !== shape(b)) return { errors: [`the board copy has ${shape(c)}, but board.json has ${shape(b)}`] };
  const title = `${L.board}: ${b.slug ?? ''}`.trim();
  const markdown = [`# ${title}`, c.concept, ...(c.diagram ? [`\`\`\`mermaid\n${c.diagram}\n\`\`\``] : [])].join('\n\n');
  const item = { id: c.question, title: L.choose, options: c.variants.map(v => ({ letter: v.id, text: v.title, pros: v.pros, cons: v.cons })), recommended: c.recommended };
  for (const k of WHY_KEYS) item[k] = c[k];
  return { title, markdown, picker: { items: [item] } };
}

/** The concept board page of the run; rp is the review-page module, null when that skill is not installed. */
export function boardPage(run, flags, rp = reviewPage) {
  if (!flags.boardHtml) return { code: 0, out: { ok: true, page: null, subagent: true } };
  const file = join(run, 'board.json');
  if (!existsSync(file)) return { code: 1, out: { ok: false, errors: ['board.json is missing: write it first'] } };
  let b;
  try { b = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { return { code: 1, out: { ok: false, errors: [`board.json: ${e.message}`] } }; }
  const checked = checkBoard(b);
  if (!checked.ok) return { code: 1, out: { ok: false, errors: checked.errors } };
  if (!rp) return { code: 0, out: { ok: true, page: null, subagent: true, pageWarning: 'review-page skill not installed: npx skills add PNNutkung/skills --skill review-page' } };
  writeFileSync(join(run, 'board.md'), boardMarkdown(b), { mode: 0o600 });
  const r = rp.writePage(file, { lang: flags.pageLang, compose: (text, { lang }) => boardView(b, text, rp.labels(lang)) });
  if (r.errors) return { code: 1, out: { ok: false, errors: r.errors } };
  if (r.translate) return { code: 0, out: { ok: true, ...r } }; // the page waits for its copy in REVIEW_PAGE_LANGUAGE: write it, run board again (ADR 0026)
  return { code: 0, out: { ok: Boolean(r.page), ...r, ...(r.page ? {} : { page: null, subagent: true }) } }; // no lang asked for: a stale translation still gives a page
}
const VALUE_OPTS = new Set(['--slug', '--dod', '--pr', '--pr-body', '--answer', '--test-cmd', '--cover-cmd', '--ptdd-run']);
const BOOL_OPTS = new Set(['--measure']);

function parse(argv) {
  const [cmd, ...rest] = argv;
  if (!COMMANDS.includes(cmd)) throw new Usage(`usage: workflow.mjs ${COMMANDS.join('|')} [options]`);
  const v = {};
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (BOOL_OPTS.has(a)) { v[a.slice(2)] = true; continue; }
    if (!VALUE_OPTS.has(a) || rest[i + 1] === undefined) throw new Usage(`unknown or incomplete option ${a}`);
    v[a.slice(2).replace(/-(\w)/g, (m, c) => c.toUpperCase())] = rest[++i];
  }
  return { cmd, v };
}

function pick(env, root, slug) {
  if (slug) {
    if (!SLUG_RE.test(slug)) throw new Usage('--slug: lowercase letters, digits and -');
    const run = runDir(env, root, slug);
    return { run, state: readState(run) };
  }
  const open = openRuns(env, root);
  if (open.length === 1) return open[0];
  const branch = currentBranch(root);
  const mine = open.length ? [] : runsOf(env, root).filter(r => r.state.branch === branch && !r.state.closed);
  if (mine.length === 1) return mine[0];
  const several = open.length ? open : mine;
  throw new Usage(several.length ? `several runs are ${open.length ? 'open' : 'done'} on this branch: pass --slug (${several.map(r => r.state.slug).join(', ')})` : 'no open run on this branch: open --slug S, or pass --slug to resume');
}

const summary = ev => ({ facts: ev.facts, measure: ev.measure, dod: ev.dod.ok, board: ev.board.ok, choice: ev.board.choice, adr: ev.adr, pr: ev.pr, review: ev.review.ok, verify: ev.verify.ok, verifyWarnings: ev.verify.warnings ?? [], retro: ev.retro });

// A started process sees its cwd as a real path (macOS /var -> /private/var, rules/paths.md); in-process callers get the same.
const realCwd = p => { try { return realpathSync(p); } catch { return p; } };

// ---------------------------------------------------------------- the mutation gate out of review (ADR 0011 phase 3, ADR 0034)
const EQUIV_FILE = 'mutation-equivalent.json', MUTATION_FILE = 'mutation.json';
const JS_EXT = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx']);
const isJs = f => JS_EXT.has(extname(f).toLowerCase());
// a file under a test folder that is never a test itself (fixtures, helpers), as paired-agent-tdd treats it
const NOT_A_TEST = /(^|\/)(__init__|conftest|setup|helpers?|fixtures?|mocks?|utils?|common)(\.(?!([^/]*\.)?(test|spec)\.\w+$)[^/]*)?$|\/(fixtures?|mocks?|__snapshots__)\//i;
const TEST_NAME = /[_.-](test|spec)\.\w+$|(^|\/)test_[^/]*\.py$/i, IN_FIXTURES = 'it is in a folder for fixtures, mocks or snapshots';
const SURVIVOR_ADVICE = 'a surviving mutant asks for a test first. Change the code only when a test shows that its behaviour stays the same';
// a test can only exercise a source of its own language family
const sameFamily = (test, src) => (isJs(test) && isJs(src)) || extname(test).toLowerCase() === extname(src).toLowerCase();
const gitText = (root, args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });

const writeJson = (run, name, obj) => {
  mkdirSync(run, { recursive: true, mode: 0o700 });
  const f = join(run, name), tmp = `${f}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(obj, null, 2)}\n`, { mode: 0o600 });
  renameSync(tmp, f);
};

// sha256 of a file's bytes, or null when it cannot be read
const fileSha = f => { try { return createHash('sha256').update(readFileSync(f)).digest('hex'); } catch { return null; } };

const NEEDS_TEST_CMD = 'the mutation check needs the test command once: next --test-cmd \'<command with {file}>\' (one test file per run; kept in the run)';
const MUTATION_WAITS = 'mutation check: not run yet. It runs once the errors above are fixed, because a full run can take hours on a large repo.';
const STOPPED = 'mutation check: stopped by a signal. The finished mutants are saved: run next again to go on.';
const CHANGED = 'another next changed this run while the quick checks ran: run next again';
const KILL_WAITS = 'kill: not run yet (the mutation gate waits for the review and the other checks)';
/** the steps whose way out runs the quick checks: time per test file and test quality (ADR 0034 A15) */
const QUICK_CHECKED = ['tdd', 'review'];
const GENERIC_DIRS = new Set(['src', 'lib', 'app', 'test', 'tests', 'utils', 'common', 'core', 'tool', 'tools']);
const NAMELESS = new Set(['index', '__init__', 'main']);

/**
 * The test files most likely to kill a mutant of `sources`, as engine tiers (opts.first). Tier 1: the changed tests and the tests whose file name holds the
 * name of a source (ledger.py: test_ledger_ids.py). Tier 2: the tests under a directory named like the directory of a source. The engine runs a tier
 * before the rest, so a mutant that a nearby test kills stops after a few runs, not after the fastest and least related files. Only the order changes.
 */
export function closestTests(sources, tests, changedTests = []) {
  const stems = [...new Set(sources.map(s => basename(s, extname(s)).toLowerCase()))].filter(s => s.length > 2 && !NAMELESS.has(s));
  const dirs = [...new Set(sources.map(s => basename(dirname(s)).toLowerCase()))].filter(d => d && d !== '.' && !GENERIC_DIRS.has(d));
  const named = tests.filter(t => changedTests.includes(t) || stems.some(s => basename(t).toLowerCase().includes(s)));
  const nearby = tests.filter(t => !named.includes(t) && dirs.some(d => t.toLowerCase().split('/').includes(d)));
  return [named, nearby].filter(tier => tier.length);
}

// the runner of the mutation check: paired-agent-tdd's direct-run.mjs. ADR 0017 row 4: the built-in one runs in this process (its runDirect() as the engine's
// o.inproc, ADR 0008 A18), no node process per test command; trust is probelib's rule: the same real path as the direct-run.mjs beside this skill, nothing else
const BUILT_IN_RUNNER = join(HERE, '..', 'paired-agent-tdd', 'direct-run.mjs');
async function inprocOf(runner) {
  if (realCwd(runner) !== realCwd(BUILT_IN_RUNNER)) return {}; // realCwd: the real path, or the path itself when it is missing (the spawn path then says so)
  const { runDirect } = await import(pathToFileURL(BUILT_IN_RUNNER).href);
  return typeof runDirect === 'function' ? { inproc: runDirect } : {};
}

const NAMES_MAX = 10;
const JOBS_PER_CORE = 1.5; // measured on 4 cores (ADR 0042): 6 runs at once end 21 % sooner than 4, 8 give nothing more

/** What the agent should know of a gate that ran, beside its survivors (ADR 0042). */
export function mutationNotes(r, sources, file) {
  const hung = r.mutants.filter(m => m.result === 'timeout'), c = r.coverage, notes = [];
  if (hung.length) notes.push(`mutation: ${hung.length} mutant(s) hung and count as caught: ${hung.map(m => `${m.id} ${m.file}:${m.line} (${m.by})`).join(', ')}`);
  const old = r.mutants.filter(m => m.result === 'survived' && m.reused).length;
  if (old) notes.push(`mutation: ${old} survivor(s) were not run again, since their tests and the files that these load did not change. To run them all again, delete ${file}`);
  const blind = r.noCoverage ?? [];
  if (blind.length) notes.push(`mutation: ${blind.length} test file(s) gave no coverage and were picked by their imports: ${blind.slice(0, NAMES_MAX).join(', ')}${blind.length > NAMES_MAX ? ` and ${blind.length - NAMES_MAX} more` : ''} (${c.none} wrote none, ${c.partial} only a part, ${c.nocov} ran Python without coverage.py)`);
  if (c?.nocov && sources.some(f => extname(f) === '.py')) notes.push('mutation: pip install coverage (in the Python that runs the tests) makes the gate faster: it then runs only the test files that ran the changed line');
  if (r.sweep) notes.push(`mutation: ${r.sweep.survivors} survivor(s) checked against ${r.sweep.tests} test file(s) that were left out: ${r.sweep.found} found`);
  return notes;
}

/** The refusal of a second gate for the same run folder (ADR 0042 A6). */
function heldError(run, state, held) {
  const j = readJournal(run, state.journalKey);
  return `the mutation gate of ${state.slug} is already running (pid ${held.pid}, started ${held.started}, ${j?.done ? `${j.done} of ${j.total} done` : 'no result yet'})`;
}

/** The progress of a gate that runs, or that was stopped halfway; null when there is none. */
function mutationProgress(run, state) {
  const j = readJournal(run, state.journalKey), running = lockOf(run) !== null;
  if (!j && !running) return null;
  return { running, done: j?.done ?? 0, total: j?.total ?? null, survivors: (j?.survivors ?? []).map(m => `${m.id} ${m.file}:${m.line}`) };
}

/**
 * Runs the mutation engine on the branch's committed changes (base...HEAD) and writes RUN/mutation.json. -> { errors, usage? }: errors [] when the gate is open.
 * Survivors always close it; WORKFLOW_MUTATION_SCORE_MIN only limits the skipped, inconclusive and unverifiable mutants. A changed file with 0 mutants is ignored.
 */
async function mutationGate({ env, root, run, state, scoreMin, select, runner = BUILT_IN_RUNNER }) {
  const mutDir = resolve(env.MUTATION_DIR || join(HERE, '..', 'mutation'));
  if (!existsSync(join(mutDir, 'engine.mjs'))) return { errors: [`the mutation skill is not at ${mutDir} (set MUTATION_DIR)`] };
  if (!existsSync(runner)) return { errors: [`the paired-agent-tdd runner is not at ${runner}`] };
  const mimp = f => import(pathToFileURL(join(mutDir, f)).href);
  const [{ runMutation, UsageError }, proc, { testsFor }, { generateMutants, touchedLines }, { readMarks }] = await Promise.all(['engine.mjs', 'proc.mjs', 'select.mjs', 'mutants.mjs', 'equivalent.mjs'].map(mimp));

  const base = baseRef(root); // never null: the review gate before this one refuses a repo with no default branch
  const changed = proc.changes(root, base, 'HEAD');
  const sources = changed.filter(c => proc.isSource(c.path) && (c.status === 'A' || c.status === 'M') && c.mode !== '120000' && c.mode !== '160000').map(c => c.path);
  if (!sources.length) {
    writeJson(run, MUTATION_FILE, { available: 0, mutants: [], score: null, pass: true, reason: 'no changed source files', base, tests: { run: [], notUsable: [] } });
    return { errors: [], written: true };
  }
  // a changed file that is named like a test and still does not count: the user must see it, or its missing kills look like gaps
  const skippedTests = changed.filter(c => c.status !== 'D' && TEST_NAME.test(c.path) && NOT_A_TEST.test(c.path)).map(c => ({ file: c.path, reason: IN_FIXTURES }));
  const skipped = skippedTests.length ? { skippedTests } : {}, skippedNotes = skippedTests.map(s => `mutation: ${s.file} is not counted as a test file: ${s.reason}`);
  const isTest = f => proc.TEST.test(f) && !proc.DOC.test(f) && !NOT_A_TEST.test(f);
  // the A21 test set: the changed tests plus every existing test whose import graph reaches a changed source (select.mjs)
  const changedTests = changed.filter(c => c.status !== 'D' && isTest(c.path)).map(c => c.path);
  const listed = gitText(root, ['ls-tree', '-r', '--name-only', '-z', 'HEAD']).split('\0').filter(f => f && isTest(f) && !changedTests.includes(f));
  const cache = new Map();
  const reaching = listed.filter(t => sources.some(src => sameFamily(t, src) && testsFor(src, [t], root, cache).length));
  const tests = [...new Set([...changedTests, ...reaching])].sort();

  // the equivalent marks: the named ptdd run's file when present, else the run folder's
  const ptddFile = state.ptddRun ? join(state.ptddRun, EQUIV_FILE) : null;
  const equivalent = ptddFile && existsSync(ptddFile) ? ptddFile : join(run, EQUIV_FILE);
  try { readMarks(equivalent); } catch (e) { return { errors: [`${equivalent}: ${e.message}`] }; }

  let r;
  if (!tests.length) {
    // nothing can kill a mutant: the gate is closed only when the change has mutants at all (a file with 0 mutants is ignored)
    const touched = touchedLines(root, base, 'HEAD', sources); // a moved file counts only its edits (ADR 0031 A18)
    const count = [...touched.keys()].reduce((n, p) => n + generateMutants(p, gitText(root, ['show', `HEAD:${p}`]), touched.get(p)).length, 0);
    r = { available: count, mutants: [], score: null, pass: !count, reason: count ? 'no test file reaches the changed sources' : 'no mutable changed lines', tests: { run: [], notUsable: [] } };
    writeJson(run, MUTATION_FILE, { ...r, base, ...skipped });
    return { written: true, notes: skippedNotes, errors: count ? [`mutation check: ${count} mutant(s) on ${sources.join(', ')} and no test file reaches them: add tests`] : [] };
  }
  // The result this tool wrote last time, only while it is byte for byte as it left (state.mutationSha): a file an agent wrote has no such hash and is ignored.
  // The engine then skips a mutant that result killed, when the mutated file and the killing test are the same bytes (ADR 0011).
  const earlier = join(run, MUTATION_FILE);
  // ADR 0042: the verdicts a stopped gate saved count the same way (readJournal checks who wrote each line).
  const reuse = [...(state.mutationSha && fileSha(earlier) === state.mutationSha ? [earlier] : []), ...(readJournal(run, state.journalKey)?.results ?? []).map(r => ({ ...r, stopped: true }))]; // stopped: its hangs count too
  const journal = openJournal(run, state.journalKey);
  try {
    r = await runMutation({ repo: root, base, head: 'HEAD', tests, first: closestTests(sources, tests, changedTests), reuse, cmd: state.testCmd, runner, ...await inprocOf(runner), max: 'unlimited', budget: 'none', jobs: Math.ceil(JOBS_PER_CORE * availableParallelism()), select, hangLimit: select === 'coverage' ? 'baseline' : 'fixed',
      onStart: journal.start, onProgress: p => { if (p.mutant.result !== 'skipped') journal.add(p.mutant); }, onSwept: journal.swept, scoreMin, equivalent, procEnv: env, procCwd: root });
  } catch (e) {
    if (e instanceof UsageError) return { errors: [`mutation check: ${e.message}`], usage: true };
    throw e;
  }
  if (r.interrupted) return { errors: [STOPPED] }; // the saved lines stay, and so does the result of the last whole gate
  const survivors = r.mutants.filter(m => m.result === 'survived');
  const counted = r.score?.counted ?? 0;
  // no mutant (NoMutants is a ptdd green rule only) or every mutant marked equivalent: nothing left to score
  const scoreOk = !r.mutants.length || !counted || (r.score.value !== null && r.score.value >= scoreMin);
  const pass = !survivors.length && scoreOk;
  writeJson(run, MUTATION_FILE, { ...r, pass, base, scoreMin, equivalentFile: equivalent, ...skipped });
  const errors = survivors.map(m => `surviving mutant ${m.id} ${m.file}:${m.line} ${m.op}: ${String(m.before).slice(0, 80)} -> ${String(m.after).slice(0, 80)}: add a test that kills it, or have a judge mark it equivalent in ${join(run, EQUIV_FILE)}`);
  if (!scoreOk) {
    const notKilled = Object.entries(r.mutants.filter(m => ['skipped', 'inconclusive', 'unverifiable'].includes(m.result)).reduce((o, m) => ({ ...o, [m.result]: (o[m.result] ?? 0) + 1 }), {})).map(([k, n]) => `${n} ${k}`).join(', ');
    errors.push(`mutation score ${r.score.value === null ? 'none' : `${Math.round(r.score.value * 10) / 10}%`} is under WORKFLOW_MUTATION_SCORE_MIN=${scoreMin}${notKilled ? ` (${notKilled})` : ''}${r.reason ? `: ${r.reason}` : ''}`);
  }
  const said = [...skippedNotes, ...(survivors.length ? [SURVIVOR_ADVICE] : [])];
  return { errors, notes: [...said, ...mutationNotes(r, sources, earlier)], written: true, mutationSha: fileSha(earlier) };
}

// ---------------------------------------------------------------- the per-file time cap out of tdd and review (retro P3)
const TIME_OFF = 'test time: not checked (rules/checks/test-time.mjs is not installed beside this skill)';

const capsOf = (tt, env) => { try { return tt.readCaps(env); } catch (e) { throw new FlagError(e.message); } };

/** Each test file the branch adds or changes (commits since the merge base, the work tree, new untracked files) runs with the test command and is timed (timeFiles)
 *  against the CI per-file cap (CHECKS_TEST_FILE_SECONDS_MAX; a note over CHECKS_TEST_FILE_WARN_SECONDS_MAX). tt: the test-time module (null: not installed).
 *  -> { errors, notes } */
export async function testTimeGate({ env, root, state, tt = testTime }) {
  if (!tt) return { errors: [], notes: [TIME_OFF] };
  const caps = capsOf(tt, env), base = baseRef(root);
  if (!state.testCmd || !base || (caps.file === null && caps.fileWarn === null)) return { errors: [], notes: [] };
  const since = gitText(root, ['merge-base', base, 'HEAD']).trim(), list = args => gitText(root, args).split('\0');
  const files = [...new Set([...list(['diff', '--name-only', '-z', '--diff-filter=AMR', since]), ...list(['ls-files', '-z', '--others', '--exclude-standard'])])]
    .filter(f => f && TEST_FILE.test(f) && !NOT_A_TEST.test(f) && /\.(m?[jt]sx?|cjs|cts|py)$/i.test(f) && existsSync(join(root, f))).sort();
  return tt.gateLines(await tt.timeFiles({ files, cmd: state.testCmd, cwd: root, env, caps }), caps);
}

// ---------------------------------------------------------------- the test-quality check out of tdd and review (ADR 0028)
const TQ_FILE = 'test-quality.json';
const COVER_EXAMPLE = 'node --test --experimental-test-coverage --test-reporter=lcov --test-reporter-destination={out}';
const TQ_WAITS = 'test-quality: not run yet: it starts when the time errors above are fixed';
const TQ_OFF = `test-quality: off (${FLAG.testQuality}=false)`;

const testQualityDir = env => resolve(env.TEST_QUALITY_DIR || join(HERE, '..', 'test-quality'));

/** the test-quality skill (TEST_QUALITY_DIR, else the sibling folder): -> { main } or { error } naming how to install it; a missing skill never skips the check */
async function testQualitySkill(env) {
  const dir = testQualityDir(env);
  if (!existsSync(join(dir, 'cli.mjs'))) return { error: `the test-quality skill is not at ${dir}: install it next to dev-workflow (npx skills add PNNutkung/skills --skill test-quality) or set TEST_QUALITY_DIR` };
  return { main: (await import(pathToFileURL(join(dir, 'cli.mjs')).href)).main };
}

/** one call of the check: -> { errors (the TQ lines), result } or { errors, usage: true } */
async function tqStages(tq, { env, root, base, state, stages, branchMin, mutation }) {
  const argv = ['check', '--repo', root, '--base', base, '--stage', stages.join(','), '--test-cmd', state.testCmd, '--branch-min', String(branchMin),
    ...(stages.includes('branch') ? ['--cover-cmd', state.coverCmd] : []), ...(mutation ? ['--mutation', mutation] : [])];
  const r = await tq.main(argv, { cwd: root, env });
  if (r.code === 2) return { errors: [`test-quality: ${r.out.error}`], usage: true };
  return { errors: r.lines, result: { ...r.out, stages } };
}

/** static, branch, condition (when on, ADR 0052) and blank, before the mutation gate: -> { errors, usage?, report (null when nothing ran) } */
async function testQualityBefore({ env, root, state, branchMin, condition }) {
  const tq = await testQualitySkill(env);
  if (tq.error) return { errors: [tq.error], report: null };
  if (!state.testCmd) return { errors: ['the test-quality check needs the test command once: next --test-cmd \'<command with {file}>\' (kept in the run)'], report: null };
  const base = baseRef(root);
  if (!base) return { errors: [`test-quality: no default branch to take the merge base against: none of ${BASE_REF_NAMES} exists`], report: null };
  const s = await tqStages(tq, { env, root, base, state, stages: ['static', 'branch', ...(condition ? ['condition'] : []), 'blank'], branchMin });
  return { ...s, report: s.result ? { ...s.result, base } : null, tq, base };
}

/** The quick checks of one `next`: time per test file (retro P3) and static, branch and blank of the test-quality check (ADR 0028). A clean result on a clean work tree
 * is kept as RUN/quick-checks.json and used again while nothing it depends on changed (quick.mjs, retro of issue #55).
 * tt: the test-time module (null: not installed). -> { errors, notes, tq (null: the check is off), usage?, quickSha? (the hash of the result just kept, for the run state) } */
export async function quickChecks({ env, root, run, state, flags, tt = testTime }) {
  const on = flags.testQuality, base = baseRef(root);
  const inputs = { testCmd: state.testCmd, on, env: envSha(env), caps: tt && capsOf(tt, env), ...(on && { coverCmd: state.coverCmd, branchMin: flags.branchMin, condition: flags.condition }) };
  const tools = [...(tt ? [fileURLToPath(TEST_TIME)] : []), ...(on ? [testQualityDir(env)] : [])];
  const keyNow = () => quickKey({ root, base, tools, inputs });
  const now = keyNow(), kept = readQuick(run, state.quickSha, now);
  if (kept) {
    const notes = [...kept.notes, `quick checks: used the result of ${kept.at} again (the same commit ${kept.head.slice(0, 7)}, no changed file)`];
    return { errors: [], notes, tq: on ? { errors: [], report: kept.report, tq: await testQualitySkill(env), base: kept.report.base } : null };
  }
  const timed = await testTimeGate({ env, root, state, tt }); // the CI per-file cap before the push (retro P3)
  if (timed.errors.length) return { errors: [...timed.errors, ...(on ? [TQ_WAITS] : [])], notes: timed.notes, tq: null }; // the slow checks wait for a time error
  const tq = on ? await testQualityBefore({ env, root, state, branchMin: flags.branchMin, condition: flags.condition }) : null;
  const r = { errors: tq?.errors ?? [], notes: [...timed.notes, ...(on ? [] : [TQ_OFF])], tq, usage: tq?.usage };
  // a file changed while the checks ran: the result belongs to no commit
  if (r.errors.length || !now || keyNow()?.key !== now.key) return r;
  writeJson(run, QUICK_FILE, { ...now, at: new Date().toISOString(), notes: r.notes, report: tq?.report ?? null });
  return { ...r, quickSha: fileSha(join(run, QUICK_FILE)) };
}

/** kill, after the mutation gate wrote RUN/mutation.json: its findings and notes join the report -> { errors }; a usage error of this call (the stages before
 * it took the same arguments, so only a mutation.json the check cannot read) closes the gate like a finding */
async function testQualityKill(before, { env, root, run, state, branchMin }) {
  const s = await tqStages(before.tq, { env, root, base: before.base, state, stages: ['kill'], branchMin, mutation: join(run, MUTATION_FILE) });
  if (s.usage) return { errors: s.errors };
  const r = before.report;
  r.findings.push(...s.result.findings);
  r.notes.push(...s.result.notes);
  r.stages = [...r.stages, 'kill'];
  r.ok = !r.findings.length;
  return { errors: s.errors };
}

/** The CLI as a function: Promise<{ code, out }> where out is the JSON object printed. deps: { env, cwd, gh, glab, dodMjs, wikiMjs, mutationRunner, facts } (mutationRunner, facts: tests only, another runner file, and the store of gather-facts or null). */
export async function main(argv, { env = process.env, cwd = process.cwd(), gh, glab, dodMjs, wikiMjs, mutationRunner, facts = factsStore } = {}) {
  try {
    cwd = realCwd(cwd);
    const flags = readFlags(env);
    if (flags.boardHtml && reviewPage) { // REVIEW_PAGE_LANGUAGE (ADR 0026): a bad value stops every command, as this skill's own flags do
      try { flags.pageLang = reviewPage.pageLanguage(env); } catch (e) { throw new FlagError(e.message); }
    }
    const { cmd, v } = parse(argv);
    const root = repoRoot(cwd);
    if (!root) throw new Usage('not inside a git repository');
    const deps = { env, gh, dodMjs, wikiMjs, facts };
    const fresh = () => ({ slug: v.slug, repo: realpathSync(root), branch: currentBranch(root), step: 'intake', measure: Boolean(v.measure), ...(facts ? { sharedFacts: true } : {}), ...(flags.onePage ? { onePage: true } : {}), ...(flags.earlyMerge ? { earlyMerge: true } : {}), skipped: {}, opened: new Date().toISOString() });

    if (cmd === 'open') {
      if (!v.slug || !SLUG_RE.test(v.slug)) throw new Usage('open needs --slug S (lowercase letters, digits and -)');
      const run = runDir(env, root, v.slug);
      const old = readState(run);
      if (old && !old.closed) return { code: 1, out: { ok: false, errors: [`a run for ${v.slug} is already open at step ${old.step}: use status`], run } };
      const state = fresh();
      writeState(run, state);
      return { code: 0, out: { ok: true, run, step: state.step, facts: facts && state.branch ? facts.state(root, state.branch, env).file : join(run, 'facts.md'), files: [...(facts ? [] : ['facts.md']), ...(state.measure ? ['measure.md'] : []), 'answers.md', 'board.json'].map(f => join(run, f)) } };
    }

    let { run, state } = pick(env, root, v.slug);
    if (!state && cmd === 'status') {
      // the run folder is gone (A18): resume from what the repo shows
      state = fresh();
      state.step = inferStep(evidence(state, run, root, deps));
      state.resumed = true;
      writeState(run, state);
    }
    if (!state) throw new Usage(`no run for ${v.slug}: open --slug ${v.slug}`);
    if (state.closed && cmd !== 'status') return { code: 1, out: { ok: false, errors: [`the run for ${state.slug} is closed`] } };

    if (cmd === 'close') { writeState(run, { ...state, closed: new Date().toISOString() }); return { code: 0, out: { ok: true, closed: run } }; }
    if (cmd === 'board') return boardPage(run, flags);
    if (cmd === 'merge-check') return mergeCheck({ state, run, root, flags, answer: v.answer, ...(gh ? { gh } : {}), ...(glab ? { glab } : {}) });

    if (cmd === 'next') {
      const held = lockOf(run); // only a gate at work holds it
      if (held) return { code: 1, out: { ok: false, step: state.step, errors: [heldError(run, state, held)] } }; // told at once: nothing is written, no check runs
      state = { ...state, journalKey: state.journalKey ?? newKey() };
      if (v.dod) state = { ...state, dod: resolve(cwd, v.dod) };
      if (v.pr) state = { ...state, pr: v.pr };
      if (v.prBody) state = { ...state, prBodyFile: resolve(cwd, v.prBody) };
      if (v.testCmd !== undefined) {
        if (!v.testCmd.includes('{file}')) throw new Usage('--test-cmd needs {file} where the test file goes (one test file per run), e.g. --test-cmd \'node --test {file}\'');
        state = { ...state, testCmd: v.testCmd };
      }
      if (v.coverCmd !== undefined) {
        if (!v.coverCmd.includes('{out}')) throw new Usage(`--cover-cmd needs {out} where the lcov file goes ({files}: the changed test files), e.g. --cover-cmd '${COVER_EXAMPLE}'`);
        state = { ...state, coverCmd: v.coverCmd };
      }
      if (v.ptddRun) state = { ...state, ptddRun: resolve(cwd, v.ptddRun) };
      writeState(run, state);
    }
    // opened before the branch was made: judge with the facts of the branch that is checked out now (ADR 0041). Only a step out of intake saves it, so a look
    // from an unrelated branch does not move the run there.
    if (state.sharedFacts && facts && state.step === 'intake' && [null, facts.mainBranch(root)].includes(state.branch)) state = { ...state, branch: currentBranch(root) ?? state.branch };
    const ev = evidence(state, run, root, deps);

    if (cmd === 'status') {
      const progress = mutationProgress(run, state);
      const needs = state.step === 'done' ? [] : gate(state.step, ev, state.measure);
      return { code: 0, out: { ok: true, run, slug: state.slug, step: state.step, index: STEPS.indexOf(state.step), resumed: Boolean(state.resumed), needs, evidence: summary(ev), ...(progress && { mutation: progress }) } };
    }
    if (cmd === 'tick') {
      if (!ev.verify.ok) return { code: 1, out: { ok: false, errors: ev.verify.errors } };
      return { code: 0, out: { ok: true, tick: ev.verify.tickable, warnings: ev.verify.warnings ?? [] } };
    }
    const r = cmd === 'skip' ? (v.answer ? skip(state, ev.answers, v.answer) : (() => { throw new Usage('skip needs --answer A<n>'); })()) : advance(state, ev);
    // Out of tdd and again out of review the quick checks run: time per test file (retro P3) and test quality (ADR 0028). Their errors join the step's own, so
    // the agent sees all at once. The mutation engine (ADR 0011) and the kill check after it run only out of review, once all of these are clean (ADR 0034):
    // a full run takes hours on a large repo, and each fix of a review finding would make it run again.
    const gateErrors = [], notes = cmd === 'next' ? [...ev.review.notes, ...ev.wiki.notes] : [];
    const hashes = {}; // of the results this tool wrote: a file an agent wrote has no such hash and is ignored
    if (cmd === 'next' && QUICK_CHECKED.includes(state.step)) {
      if (flags.testQuality && !state.coverCmd) throw new Usage(`the test-quality check needs the cover command once: next --cover-cmd '<command writing lcov to {out}>' (kept in the run), e.g. --cover-cmd '${COVER_EXAMPLE}'; ${FLAG.testQuality}=false turns the check off`);
      const quick = await quickChecks({ env, root, run, state, flags }), { tq } = quick;
      if (quick.usage) return { code: 2, out: { ok: false, step: state.step, errors: [...tq.errors, ...r.errors] } };
      gateErrors.push(...quick.errors);
      notes.push(...quick.notes);
      if (quick.quickSha) {
        hashes.quickSha = quick.quickSha;
        writeState(run, { ...readState(run), ...hashes }); // kept when the step stays too: the next run then has less to do. Read again: another next can have moved on
      }
      const noted = notes.length ? { notes } : {};
      const saveTq = note => { if (tq?.report) { if (note) tq.report.notes.push(note); writeJson(run, TQ_FILE, tq.report); } };
      if (!flags.mutationCheck) saveTq(`kill: not run (${FLAG.mutationCheck}=false: no mutation result to check against)`);
      else if (!state.testCmd) { // a usage error, told at once and not only when the engine starts
        return { code: 2, out: { ok: false, step: state.step, errors: [...r.errors, ...gateErrors, NEEDS_TEST_CMD, ...(state.step === 'review' ? [MUTATION_WAITS] : [])], ...noted } };
      } else if (state.step === 'tdd') saveTq(KILL_WAITS);
      else if (!r.ok || gateErrors.length) {
        saveTq(KILL_WAITS);
        return { code: 1, out: { ok: false, step: state.step, errors: [...r.errors, ...gateErrors, MUTATION_WAITS], ...noted } };
      } else {
        const lock = lockRun(run);
        if (lock.held) return { code: 1, out: { ok: false, step: state.step, errors: [heldError(run, state, lock.held)], ...noted } };
        let m;
        try {
          const now = readState(run); // another next can have finished since this one read it
          if (now.step !== state.step || now.mutationSha !== state.mutationSha) return { code: 1, out: { ok: false, step: now.step, errors: [CHANGED], ...noted } };
          const commit = gitText(root, ['rev-parse', 'HEAD']).trim(); // before the gate: a commit made while it runs is not tested
          m = await mutationGate({ env, root, run, state, scoreMin: flags.mutationScoreMin, select: flags.mutationSelect, ...mutationRunner ? { runner: mutationRunner } : {} });
          if (m.mutationSha) hashes.mutationSha = m.mutationSha;
          if (!m.errors.length) hashes.mutation = { commit }; // merge-check reads it (ADR 0044)
          writeState(run, { ...state, ...hashes }); // kept when the gate is shut too: the next run skips the mutants this one killed
          if (m.written) openJournal(run, state.journalKey).close(); // only now: mutation.json and its hash are saved
        } finally { lock.release(); }
        if (m.usage) return { code: 2, out: { ok: false, step: state.step, errors: m.errors } };
        gateErrors.push(...m.errors);
        notes.push(...(m.notes ?? []));
        if (tq?.report && m.written) gateErrors.push(...(await testQualityKill(tq, { env, root, run, state, branchMin: flags.branchMin })).errors);
        saveTq();
      }
    }
    if (r.state?.step === 'done' && state.earlyMerge && flags.earlyMerge) notes.push(`just before the merge: node ${fileURLToPath(import.meta.url)} merge-check`);
    const noted = notes.length ? { notes } : {};
    if (gateErrors.length) return { code: 1, out: { ok: false, step: state.step, errors: [...r.errors, ...gateErrors], ...noted } };
    if (!r.ok) return { code: 1, out: { ok: false, step: state.step, errors: r.errors, ...noted } };
    if (cmd === 'next') keepPlan(state, run);
    writeState(run, { ...r.state, ...hashes });
    return { code: 0, out: { ok: true, from: state.step, step: r.state.step, ...noted } };
  } catch (e) {
    if (e instanceof Usage || e instanceof FlagError) return { code: 2, out: { ok: false, errors: [e.message] } };
    throw e;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = await main(process.argv.slice(2));
  for (const n of out.notes ?? []) process.stderr.write(`${n}\n`); // test-quality: off (...)
  process.stdout.write(`${JSON.stringify(out)}\n`);
  process.exitCode = code === 0 && out.translate ? 3 : code; // exit 3: the review page waits for its copy in REVIEW_PAGE_LANGUAGE (ADR 0026)
}
