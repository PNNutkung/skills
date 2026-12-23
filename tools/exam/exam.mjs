#!/usr/bin/env node
// The exam of the skills in this repo (ADR 0035): runs practice and hidden cases on one commit with `claude plugin eval`, keeps the raw
// output, and compares the scores with the baseline. A repo tool: the plugin does not ship it. Hidden cases show only as totals per skill.
// Usage: node tools/exam/exam.mjs open|close|check|run|save|baseline|compare|table-check   (flags: README.md in this folder)
// Prints one JSON line. Exit 0 ok, 1 the check or the exam did not pass, 2 usage or settings error, 3 the result is not complete.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCases, listCases } from './cases.mjs';
import { matches } from './lock.mjs';
import { acquire } from './runlock.mjs';
import { SettingsError, loadSettings } from './settings.mjs';
import { buildTable, compareTables, hashSkill, isUnstable } from './table.mjs';

const OK = 0, FAILED = 1, USAGE = 2, INCOMPLETE = 3;
const PLUGIN_PARTS = ['.claude-plugin', 'skills', 'rules', 'hooks', 'lib'];
const HASHED_PARTS = ['skills', 'rules'];
const STOP_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
const BUFFER_MAX = 256 * 1024 * 1024;
const TURNS_RE = /maximum number of turns/i; // the skill ran out of turns: a real failed answer, not a broken run

class UsageError extends Error {}

const json = file => JSON.parse(readFileSync(file, 'utf8'));
/** Written whole and then renamed: a killed process never leaves half a file. */
function writeJson(file, value) {
  writeFileSync(`${file}.new`, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(`${file}.new`, file);
}

// ---- git

function gitTry(cwd, args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  const r = spawnSync('git', args, { cwd, env, maxBuffer: BUFFER_MAX });
  return { ok: r.status === 0, out: String(r.stdout ?? ''), err: String(r.stderr ?? r.error?.message ?? '').trim() };
}

function git(cwd, ...args) {
  const r = gitTry(cwd, args);
  if (!r.ok) throw new UsageError(`git ${args[0]} failed: ${r.err}`);
  return r.out;
}

const lines = text => text.split('\0').filter(Boolean);

function currentBranch(root) {
  const r = gitTry(root, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
  if (!r.ok) throw new UsageError('HEAD is detached: check out a branch first');
  return r.out.trim();
}

/** Files that this branch changes against main, with the uncommitted ones. */
function changedFiles(root) {
  const base = ['origin/main', 'main'].map(ref => gitTry(root, ['merge-base', 'HEAD', ref])).find(r => r.ok)?.out.trim() ?? 'HEAD';
  return [...lines(git(root, 'diff', '--name-only', '--no-renames', '-z', base)), ...lines(git(root, 'ls-files', '--others', '--exclude-standard', '-z'))];
}

/** The skill names of a commit, or of the work tree when commit is null. */
function skillNames(root, commit) {
  const paths = commit
    ? lines(git(root, 'ls-tree', '-r', '-z', '--name-only', commit, '--', 'skills'))
    : lines(git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'skills')).filter(p => existsSync(join(root, p)));
  return [...new Set(paths.map(p => /^skills\/([^/]+)\/SKILL\.md$/.exec(p)?.[1]).filter(Boolean))].sort();
}

function hashEntries(dir, paths) {
  return paths.filter(p => existsSync(join(dir, p))).map(path => ({ path, data: readFileSync(join(dir, path)) }));
}

// ---- commands on the branch mark and the cases

function open({ root, settings, flags }) {
  const branch = currentBranch(root);
  const judged = changedFiles(root).filter(f => matches(f, settings.judged));
  if (judged.length) return [FAILED, { ok: false, branch, reason: 'this branch already changes a skill or rule: open the exam on its own branch', judged }];
  const mark = flags.hidden ? 'hidden' : 'cases';
  git(root, 'config', `branch.${branch}.exam`, mark);
  if (flags.hidden) git(root, 'config', `branch.${branch}.examHidden`, resolve(flags.cwd, flags.hidden));
  return [OK, { ok: true, branch, mark }];
}

function close({ root }) {
  const branch = currentBranch(root);
  for (const key of ['exam', 'examHidden']) gitTry(root, ['config', '--unset-all', `branch.${branch}.${key}`]);
  return [OK, { ok: true, branch }];
}

const baselineFile = root => join(root, 'tools', 'exam', 'baseline.json');
const hiddenProblem = dir => (existsSync(join(dir, 'cases')) ? null : 'the hidden folder has no cases/ folder that can be read');

function check({ root, settings, flags }) {
  const hidden = flags.hidden ? resolve(flags.cwd, flags.hidden) : null;
  const skills = skillNames(root, null);
  const known = existsSync(baselineFile(root)) ? Object.keys(json(baselineFile(root)).skills) : null;
  const problem = hidden && hiddenProblem(hidden);
  if (problem) return [INCOMPLETE, { ok: false, errors: [problem], warnings: [], skills: {} }];
  const { errors, warnings } = checkCases({ root, settings, skills, known, hidden });
  const count = (dir, skill) => listCases(dir).filter(c => c.skill === skill).length;
  const counts = Object.fromEntries(skills.map(s => [s, { practice: count(join(root, 'evals'), s), hidden: hidden && count(join(hidden, 'cases'), s) }]));
  return [errors.length ? FAILED : OK, { ok: !errors.length, errors, warnings, skills: counts }];
}

// ---- run

function filesOf(dir) {
  return readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap(e => (e.isDirectory() ? filesOf(join(dir, e.name)) : [join(dir, e.name)]));
}

/** The same input gives the same run folder, so a second run finds what the first one did. */
function runName(input, cases) {
  const hash = createHash('sha256').update(JSON.stringify(input)).update(hashCases(cases)).digest('hex');
  return `${input.commit.slice(0, 12)}-${hash.slice(0, 12)}`;
}

function findDamage(root, id) {
  const damage = json(join(root, 'tools', 'exam', 'damage.json')).find(d => d.id === id);
  if (!damage) throw new UsageError(`no damage ${id} in tools/exam/damage.json`);
  return damage;
}

function buildPlugin(tmp, root, commit, damage) {
  const parts = lines(git(root, 'ls-tree', '-z', '--name-only', commit)).filter(p => PLUGIN_PARTS.includes(p));
  const tar = join(tmp, 'commit.tar'), plugin = join(tmp, 'plugin');
  mkdirSync(plugin);
  git(root, 'archive', '--format=tar', '-o', tar, commit, '--', ...parts);
  const r = spawnSync('tar', ['-xf', tar, '-C', plugin]);
  if (r.status !== 0) throw new UsageError(`tar failed: ${r.stderr}`);
  if (damage) {
    const file = join(plugin, damage.file), pieces = readFileSync(file, 'utf8').split(damage.cut);
    if (pieces.length !== 2) throw new UsageError(`damage ${damage.id}: its text is ${pieces.length - 1} times in ${damage.file}, it must be there once`);
    writeFileSync(file, pieces.join(''));
  }
  return plugin;
}

/** Runs of one case as [{score, passed}], or null when a run is missing or broke before the skill could answer. */
function readRuns(runs, want) {
  if (!Array.isArray(runs) || runs.length !== want) return null;
  if (runs.some(r => r.error && !TURNS_RE.test(r.error))) return null;
  return runs.map(r => (r.error ? { score: 0, passed: false } : { score: r.score, passed: r.passed }));
}

/** Runs claude and passes a stop signal on to it, so that it never goes on alone. -> { status, text, stopped } */
function runClaude(claude, args, cwd) {
  return new Promise(done => {
    const child = spawn(claude, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '', stopped = null;
    const stop = signal => { stopped = signal; child.kill(signal); };
    const end = status => {
      for (const s of STOP_SIGNALS) process.removeListener(s, stop);
      done({ status, text, stopped });
    };
    for (const s of STOP_SIGNALS) process.on(s, stop);
    for (const stream of [child.stdout, child.stderr]) stream.on('data', data => { text += data; });
    child.on('error', e => { text += e.message; end(e.code); });
    child.on('close', status => end(status));
  });
}

/** One `claude plugin eval` over the given cases -> {data} or {problem}. Its text goes only to the log: it can name hidden cases. */
async function evalCases({ plugin, folder, settings, cases, left, claude }) {
  rmSync(join(plugin, 'evals'), { recursive: true, force: true });
  for (const c of cases) cpSync(c.dir, join(plugin, 'evals', c.key), { recursive: true });
  const n = readdirSync(join(folder, 'raw')).length + 1, file = join(folder, 'raw', `${n}.json`);
  const r = await runClaude(claude, ['plugin', 'eval', plugin, '--trust-plugin', '--no-publish', '--ablation', 'none', '--runs', String(settings.runsPerCase),
    '-j', String(settings.concurrency), '--model', settings.model, '--max-cost-usd', String(left), '--json', file], plugin);
  const log = join(folder, 'claude.log');
  writeFileSync(log, `--- ${n}: exit ${r.status}\n${r.text}\n`, { flag: 'a' });
  if (r.stopped) return { problem: `stopped by ${r.stopped}` };
  try { return { data: json(file) }; } catch {
    writeJson(file, { failed: true, exit: r.status }); // keeps the number of this call taken
    return { problem: `claude plugin eval gave no result (exit ${r.status}); its output is in ${log}` };
  }
}

/** Runs what is missing, first the first sets, then a second set of each unstable case. Changes state, returns why it stopped or null. */
async function fill({ state, cases, skills, settings, costMax, save, ...rest }) {
  let left = costMax;
  for (const set of ['first', 'second']) {
    for (const skill of skills) {
      const need = cases.filter(c => c.skill === skill && (set === 'first' ? !state.sets[c.key]?.first : state.sets[c.key]?.first && isUnstable(state.sets[c.key].first) && !state.sets[c.key].second));
      if (!need.length) continue;
      if (left <= 0) return `the cost limit of $${costMax} is reached`;
      const { data, problem } = await evalCases({ ...rest, settings, cases: need, left });
      if (problem) return problem;
      left -= data.costUsd;
      state.costUsd += data.costUsd;
      if (state.claudeVersion !== data.claudeVersion) state.sets = {}; // scores of two versions never mix in one table
      state.claudeVersion = data.claudeVersion;
      for (const c of need) {
        const runs = readRuns(data.cases.find(x => x.dir === `evals/${c.key}`)?.arms?.with, settings.runsPerCase);
        if (runs) state.sets[c.key] = { ...state.sets[c.key], [set]: runs };
      }
      save();
      if (data.partial) return left <= 0 ? `the cost limit of $${costMax} is reached` : 'claude plugin eval stopped before the end (cost or usage limit)';
    }
  }
  return null;
}

const isDone = set => Boolean(set?.first && (!isUnstable(set.first) || set.second));

function missingOf(cases, state) {
  const open = cases.filter(c => !isDone(state.sets[c.key]));
  const hidden = {};
  for (const c of open.filter(x => x.hidden)) hidden[c.skill] = (hidden[c.skill] ?? 0) + 1;
  return { practice: open.filter(c => !c.hidden).map(c => `${c.skill}/${c.name}`), hidden };
}

function planRun({ root, settings, flags }) {
  const commit = git(root, 'rev-parse', '--verify', '--end-of-options', `${flags.commit}^{commit}`).trim();
  const damage = flags.damage ? findDamage(root, flags.damage) : null;
  const all = skillNames(root, commit), only = flags.skill ?? damage?.skill;
  if (only && !all.includes(only)) throw new UsageError(`${flags.commit} has no skill ${only}`);
  const skills = only ? [only] : all;
  const hidden = flags.hidden ? resolve(flags.cwd, flags.hidden) : null;
  const load = (dir, isHidden) => listCases(dir).filter(c => skills.includes(c.skill))
    .map(c => ({ ...c, hidden: isHidden, key: `${isHidden ? 'hidden' : 'practice'}/${c.skill}.${c.name}` }));
  const cases = [...load(join(root, 'evals'), false), ...(hidden ? load(join(hidden, 'cases'), true) : [])];
  const unreadable = hidden && hiddenProblem(hidden);
  const problems = unreadable ? [unreadable] : checkCases({ root, settings, skills: all, known: null, hidden, only: skills }).errors;
  const count = (skill, isHidden) => cases.filter(c => c.skill === skill && c.hidden === isHidden).length;
  const expected = Object.fromEntries(skills.map(s => [s, { practice: count(s, false), hidden: hidden && count(s, true) }]));
  return { commit, damage, skills, hidden, cases, expected, problems };
}

function readState(file) {
  try { return json(file); } catch { return { claudeVersion: null, costUsd: 0, sets: {} }; } // no state yet, or one that cannot be read
}

/** The scores of two runs compare only when the cases are the same: a hash per skill, which tells nothing about a hidden case. */
function hashCases(cases) {
  const hash = createHash('sha256');
  for (const c of cases) for (const file of filesOf(c.dir)) hash.update(`\0${c.key}\0${file.slice(c.dir.length)}\0`).update(readFileSync(file));
  return hash.digest('hex');
}

async function run(ctx) {
  const { root, settings, flags, env } = ctx;
  const cache = env.EXAM_CACHE_DIR || join(homedir(), '.cache', 'skills-exam-runs');
  const lock = acquire(join(cache, 'run.lock'));
  if (!lock.ok) return [INCOMPLETE, { ok: false, reason: `another exam run is open (process ${lock.pid}): wait for it to end, then run again` }];
  const tmp = mkdtempSync(join(tmpdir(), 'skills-exam-'));
  try {
    const plan = planRun(ctx), { commit, damage, skills, hidden, cases, expected, problems } = plan;
    if (problems.length) return [INCOMPLETE, { ok: false, run: null, table: null, missing: missingOf(cases, { sets: {} }), reason: problems.join('; ') }];
    const { model, runsPerCase } = settings;
    const folder = join(cache, runName({ commit, damage, skills, hidden: Boolean(hidden), model, runsPerCase }, cases));
    mkdirSync(join(folder, 'raw'), { recursive: true });
    const stateFile = join(folder, 'state.json');
    const state = readState(stateFile);
    const plugin = buildPlugin(tmp, root, commit, damage);
    const stopped = await fill({ state, cases, skills, settings, plugin, folder, costMax: flags['cost-max'] ?? settings.costMaxUsd,
      claude: env.EXAM_CLAUDE_BIN || 'claude', save: () => writeJson(stateFile, state) });
    const entries = hashEntries(plugin, HASHED_PARTS.filter(p => existsSync(join(plugin, p))).flatMap(p => filesOf(join(plugin, p))).map(f => f.slice(plugin.length + 1)));
    const table = buildTable({
      commit, model, claudeVersion: state.claudeVersion, damage: damage?.id ?? null, costUsd: state.costUsd, skills, expected,
      results: cases.filter(c => state.sets[c.key]?.first).map(c => ({ skill: c.skill, name: c.name, hidden: c.hidden, first: state.sets[c.key].first, second: state.sets[c.key].second ?? null })),
      hashes: Object.fromEntries(skills.map(s => [s, hashSkill(s, entries)])),
      caseHashes: Object.fromEntries(skills.map(s => [s, hashCases(cases.filter(c => c.skill === s))])),
    });
    writeJson(join(folder, 'table.json'), table);
    writeJson(join(folder, 'run.json'), { commit, hidden });
    const reason = table.complete ? null : stopped ?? (hidden ? 'some cases have no full result: run the same command again' : 'the hidden cases were not run: give --hidden <folder>');
    return [table.complete ? OK : INCOMPLETE, { ok: table.complete, run: folder, table, missing: missingOf(cases, state), reason }];
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    lock.release();
  }
}

// ---- commands on a finished run

function openRun(flags) {
  const folder = resolve(flags.cwd, flags.run);
  try { return { folder, ...json(join(folder, 'run.json')), table: json(join(folder, 'table.json')) }; } catch (e) {
    throw new UsageError(`${folder} is not the folder of an exam run: ${e.message}`);
  }
}

const notComplete = () => [INCOMPLETE, { ok: false, reason: 'the exam result is not complete: run the same command again first' }];
const savedPath = r => join('results', r.commit, basename(r.folder));
const isSaved = r => gitTry(r.hidden, ['cat-file', '-e', `HEAD:${savedPath(r)}/table.json`]).ok;

function save({ flags }) {
  const r = openRun(flags);
  if (!r.table.complete) return notComplete();
  if (!existsSync(join(r.hidden, 'cases'))) return [INCOMPLETE, { ok: false, reason: 'the hidden folder of this run cannot be read' }];
  const path = savedPath(r);
  if (!isSaved(r)) {
    if (git(r.hidden, 'status', '--porcelain').trim()) return [FAILED, { ok: false, reason: 'the hidden folder has other changes: commit them first' }];
    cpSync(r.folder, join(r.hidden, path), { recursive: true });
    git(r.hidden, 'add', '--force', '--', path);
    const done = gitTry(r.hidden, ['commit', '--quiet', '-m', `Exam result of ${r.commit.slice(0, 12)}${r.table.damage ? ` with damage ${r.table.damage}` : ''}`]);
    if (!done.ok) { // leave the folder as it was, so the next save starts clean
      gitTry(r.hidden, ['rm', '-r', '--quiet', '--cached', '--', path]);
      rmSync(join(r.hidden, path), { recursive: true, force: true });
      return [FAILED, { ok: false, reason: 'the hidden folder refused the commit: run git commit there by hand to see why' }];
    }
  }
  return [OK, { ok: true, path, commit: git(r.hidden, 'rev-parse', 'HEAD').trim() }];
}

function baseline({ root, flags }) {
  const r = openRun(flags);
  if (!r.table.complete) return notComplete();
  if (r.table.damage) return [FAILED, { ok: false, reason: `the run used damage ${r.table.damage}` }];
  const absent = skillNames(root, r.commit).filter(s => !Object.hasOwn(r.table.skills, s));
  if (absent.length) return [FAILED, { ok: false, reason: `the run has no result for ${absent.join(', ')}` }];
  if (!isSaved(r)) return [FAILED, { ok: false, reason: 'the raw output is not saved: run exam.mjs save first' }];
  writeJson(baselineFile(root), r.table);
  return [OK, { ok: true, file: baselineFile(root), skills: Object.keys(r.table.skills).length }];
}

function compare({ root, flags }) {
  const { table } = openRun(flags);
  if (!table.complete) return notComplete();
  if (!existsSync(baselineFile(root))) throw new UsageError('there is no tools/exam/baseline.json');
  const r = compareTables(table, json(baselineFile(root)));
  return [r.ok ? OK : FAILED, r];
}

function tableCheck({ root, flags }) {
  let table;
  try { table = json(resolve(flags.cwd, flags.file)); } catch (e) { throw new UsageError(`cannot read the table: ${e.message}`); }
  if (!table?.skills || !Object.keys(table.skills).length) throw new UsageError('the file is not a score table');
  const entries = hashEntries(root, lines(git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', ...HASHED_PARTS)));
  const stale = Object.keys(table.skills).filter(s => table.skills[s].hash !== hashSkill(s, entries)).sort();
  if (stale.length) return [FAILED, { ok: false, stale }];
  return table.complete ? [OK, { ok: true, stale }] : [INCOMPLETE, { ok: false, stale, reason: 'the table is not complete' }];
}

// ---- command line

const COMMANDS = {
  open: { run: open, may: ['hidden'] },
  close: { run: close },
  check: { run: check, may: ['hidden'] },
  run: { run, must: ['commit'], may: ['skill', 'hidden', 'damage', 'cost-max'] },
  save: { run: save, must: ['run'] },
  baseline: { run: baseline, must: ['run'] },
  compare: { run: compare, must: ['run'] },
  'table-check': { run: tableCheck, must: ['file'] },
};

function parseFlags(name, args) {
  const command = Object.hasOwn(COMMANDS, name ?? '') ? COMMANDS[name] : null;
  if (!command) throw new UsageError(`usage: exam.mjs ${Object.keys(COMMANDS).join('|')}`);
  const { must = [], may = [] } = command, flags = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || ![...must, ...may].includes(key)) throw new UsageError(`${name} does not know ${args[i]}`);
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw new UsageError(`${args[i]} needs a value`);
    flags[key] = args[i + 1];
  }
  for (const key of must) if (!flags[key]) throw new UsageError(`${name} needs --${key}`);
  if (flags['cost-max'] !== undefined) {
    flags['cost-max'] = Number(flags['cost-max']);
    if (!(flags['cost-max'] > 0 && flags['cost-max'] < Infinity)) throw new UsageError('--cost-max must be a number above 0');
  }
  return { command, flags };
}

/** -> { code, out }: the exit code and the object to print. */
export async function main(argv, { cwd = process.cwd(), env = process.env } = {}) {
  try {
    const { command, flags } = parseFlags(argv[0], argv.slice(1));
    const root = git(cwd, 'rev-parse', '--show-toplevel').trim();
    const [code, out] = await command.run({ root, settings: loadSettings(root), flags: { ...flags, cwd }, env });
    return { code, out };
  } catch (e) {
    if (e instanceof UsageError || e instanceof SettingsError) return { code: USAGE, out: { ok: false, reason: e.message } };
    // the message of an unexpected error can hold the path of a hidden case: say only its kind
    return { code: INCOMPLETE, out: { ok: false, reason: `unexpected error ${e.code ?? e.name}` } };
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = await main(process.argv.slice(2));
  console.log(JSON.stringify(out));
  if (out.reason) console.error(out.reason);
  process.exitCode = code;
}
