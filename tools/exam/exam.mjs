#!/usr/bin/env node
// The exam of the skills in this repo (ADR 0035): runs practice and hidden cases on one commit with `claude plugin eval`, keeps the raw
// output, and compares the scores with the baseline. A repo tool: the plugin does not ship it. Hidden cases show only as totals per skill.
// `bare` runs the cases with no skill at all: one that still passes measures nothing (ADR 0045).
// `refresh` puts one new case into the hidden set and moves the oldest hidden one to the practice set (ADR 0048).
// Usage: node tools/exam/exam.mjs open|close|check|run|save|baseline|compare|table-check|bare|bare-check|refresh   (flags: README.md in this folder)
// Prints one JSON line. Exit 0 ok, 1 the check or the exam did not pass, 2 usage or settings error, 3 the result is not complete.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BARE_VERSION, EMPTY_PLUGIN, asksForSkill, hiddenLine, isEmpty, isWeak, judge, keepTrue, shown } from './bare.mjs';
import { checkCases, listCases, readCase } from './cases.mjs';
import { UsageError, currentBranch, git, gitTry, lines } from './git.mjs';
import { matches } from './lock.mjs';
import { PROPOSER, PROPOSER_FOLDER, TEXT_FOLDERS, repoPath, skillsIn } from './places.mjs';
import { byAge, parseDays, surplus, writeDays } from './refresh.mjs';
import { acquire } from './runlock.mjs';
import { SettingsError, loadSettings } from './settings.mjs';
import { buildTable, compareTables, hashSkill, isUnstable, otherSetup } from './table.mjs';
import { parsePage } from '../../skills/wiki/format.mjs';
import { findPrivate } from '../../skills/wiki/private.mjs';

const OK = 0, FAILED = 1, USAGE = 2, INCOMPLETE = 3;
const PLUGIN_PARTS = ['.claude-plugin', 'skills', 'rules', 'hooks', 'lib'];
const HASHED_PARTS = ['skills', 'rules']; // of the temporary plugin, which holds the proposer in skills/
const STOP_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'];
const TURNS_RE = /maximum number of turns/i; // the skill ran out of turns: a real failed answer, not a broken run
const LIMIT_RE = /^exit \d+: (?:You['’]ve (?:hit|reached) your [^\n]*\blimit\b|(?:You['’]re|Your org(?:anization)? is) out of (?:extra )?usage\b)/i; // the program says this, not the agent in its answer
const USAGE_LIMIT = 'usage limit: run the same command again after the reset';

const json = file => JSON.parse(readFileSync(file, 'utf8'));
/** Written whole and then renamed: a killed process never leaves half a file. */
function writeJson(file, value) {
  writeFileSync(`${file}.new`, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(`${file}.new`, file);
}

// ---- git

/** Files that this branch changes against main, with the uncommitted ones. */
function changedFiles(root) {
  const base = ['origin/main', 'main'].map(ref => gitTry(root, ['merge-base', 'HEAD', ref])).find(r => r.ok)?.out.trim() ?? 'HEAD';
  return [...lines(git(root, 'diff', '--name-only', '--no-renames', '-z', base)), ...lines(git(root, 'ls-files', '--others', '--exclude-standard', '-z'))];
}

/** The skill names of a commit, or of the work tree when commit is null. */
function skillNames(root, commit) {
  const paths = commit
    ? lines(git(root, 'ls-tree', '-r', '-z', '--name-only', commit, '--', 'skills', PROPOSER_FOLDER))
    : lines(git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', 'skills', PROPOSER_FOLDER)).filter(p => existsSync(join(root, p)));
  return skillsIn(paths);
}

function hashEntries(dir, paths) {
  return paths.filter(p => existsSync(join(dir, p))).map(path => ({ path, data: readFileSync(join(dir, path)) }));
}

// ---- commands on the branch mark and the cases

function open({ root, settings, flags }) {
  const branch = currentBranch(root);
  const judged = changedFiles(root).filter(f => matches(f, settings.judged));
  if (judged.length) return [FAILED, { branch, reason: 'this branch already changes a skill or rule: open the exam on its own branch', judged }];
  const mark = flags.hidden ? 'hidden' : 'cases';
  git(root, 'config', `branch.${branch}.exam`, mark);
  if (flags.hidden) git(root, 'config', `branch.${branch}.examHidden`, resolve(flags.cwd, flags.hidden));
  return [OK, { branch, mark }];
}

function close({ root }) {
  const branch = currentBranch(root);
  for (const key of ['exam', 'examHidden']) gitTry(root, ['config', '--unset-all', `branch.${branch}.${key}`]);
  return [OK, { branch }];
}

const baselineFile = root => join(root, 'tools', 'exam', 'baseline.json');
const hiddenProblem = dir => (existsSync(join(dir, 'cases')) ? null : 'the hidden folder has no cases/ folder that can be read');

function check({ root, settings, flags }) {
  const hidden = flags.hidden ? resolve(flags.cwd, flags.hidden) : null;
  const skills = skillNames(root, null);
  const known = existsSync(baselineFile(root)) ? Object.keys(json(baselineFile(root)).skills) : null;
  const problem = hidden && hiddenProblem(hidden);
  if (problem) return [INCOMPLETE, { errors: [problem], warnings: [], skills: {} }];
  const { errors, warnings } = checkCases({ root, settings, skills, known, hidden });
  const count = (dir, skill) => listCases(dir).filter(c => c.skill === skill).length;
  const counts = Object.fromEntries(skills.map(s => [s, { practice: count(join(root, 'evals'), s), hidden: hidden && count(join(hidden, 'cases'), s) }]));
  return [errors.length ? FAILED : OK, { errors, warnings, skills: counts }];
}

// ---- run

function filesOf(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? filesOf(join(dir, e.name)) : [join(dir, e.name)]));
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
  const parts = lines(git(root, 'ls-tree', '-z', '--name-only', commit, '--', ...PLUGIN_PARTS, PROPOSER_FOLDER));
  if (/^120000 /m.test(git(root, 'ls-tree', '-r', commit, '--', PROPOSER_FOLDER))) throw new UsageError(`${PROPOSER_FOLDER} holds a symlink: it breaks in the copy that the exam loads`);
  const tar = join(tmp, 'commit.tar'), plugin = join(tmp, 'plugin');
  mkdirSync(plugin);
  git(root, 'archive', '--format=tar', '-o', tar, commit, '--', ...parts);
  execFileSync('tar', ['-xf', tar, '-C', plugin], { stdio: 'ignore' });
  if (damage) {
    const file = join(plugin, damage.file), pieces = readFileSync(file, 'utf8').split(damage.cut);
    if (pieces.length !== 2) throw new UsageError(`damage ${damage.id}: its text is ${pieces.length - 1} times in ${damage.file}, it must be there once`);
    writeFileSync(file, pieces.join(''));
  }
  if (parts.includes(PROPOSER_FOLDER)) renameSync(join(plugin, PROPOSER_FOLDER), join(plugin, 'skills', PROPOSER)); // so the agent loads it like the others
  return plugin;
}

const runsOf = (data, c) => data.cases.find(x => x.dir === `evals/${c.key}`)?.arms?.with;

const isLimited = runs => Array.isArray(runs) && runs.some(r => LIMIT_RE.test(r?.error ?? ''));

/** Runs of one case as [{passed}], or null when a run is missing or broke before the skill could answer. */
function readRuns(runs, want) {
  if (!Array.isArray(runs) || runs.length !== want) return null;
  if (runs.some(r => r.error && !TURNS_RE.test(r.error))) return null;
  return runs.map(r => ({ passed: !r.error && r.passed }));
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
async function evalCases({ plugin, folder, settings, cases, left, claude, copies = () => true }) {
  rmSync(join(plugin, 'evals'), { recursive: true, force: true });
  for (const c of cases) cpSync(c.dir, join(plugin, 'evals', c.key), { recursive: true, filter: copies });
  const n = readdirSync(join(folder, 'raw')).length + 1, file = join(folder, 'raw', `${n}.json`);
  const r = await runClaude(claude, ['plugin', 'eval', plugin, '--trust-plugin', '--no-publish', '--ablation', 'none', '--runs', String(settings.runsPerCase),
    '-j', String(settings.concurrency), '--model', settings.model, '--max-cost-usd', String(left), '--json', file], plugin);
  const log = join(folder, 'claude.log');
  writeFileSync(log, `--- ${n}: exit ${r.status}\n${r.text}\n`, { flag: 'a' });
  if (r.stopped) return { problem: `stopped by ${r.stopped}` };
  try {
    const data = json(file);
    if (!Number.isFinite(data.costUsd) || !Array.isArray(data.cases)) throw new Error('no cost or no cases'); // half a result: its price is not known
    return { data };
  } catch {
    writeJson(file, { exit: r.status }); // keeps the number of this call taken
    return { problem: `claude plugin eval gave no result (exit ${r.status}); its output is in ${log}` };
  }
}

/** Runs what is missing, first the first sets, then a second set of each unstable case. Changes state.
 *  -> { stopped: why it stopped or null, spentUsd: what these calls cost, null when a call gave no cost } */
async function fill({ state, cases, skills, settings, costMax, save, ...rest }) {
  let left = costMax;
  const end = stopped => ({ stopped, spentUsd: costMax - left });
  for (const set of ['first', 'second']) {
    for (const skill of skills) {
      const need = cases.filter(c => c.skill === skill && (set === 'first' ? !state.sets[c.key]?.first : state.sets[c.key]?.first && isUnstable(state.sets[c.key].first) && !state.sets[c.key].second));
      if (!need.length) continue;
      if (left <= 0) return end(`the cost limit of $${costMax} is reached`);
      const { data, problem } = await evalCases({ ...rest, settings, cases: need, left });
      if (problem) return { stopped: problem, spentUsd: null };
      left -= data.costUsd;
      state.costUsd += data.costUsd;
      if (state.claudeVersion !== data.claudeVersion) state.sets = {}; // scores of two versions never mix in one table
      state.claudeVersion = data.claudeVersion;
      for (const c of need) {
        const runs = readRuns(runsOf(data, c), settings.runsPerCase);
        if (runs) state.sets[c.key] = { ...state.sets[c.key], [set]: runs };
      }
      save();
      if (need.some(c => isLimited(runsOf(data, c)))) return end(USAGE_LIMIT);
      if (data.partial) return end(left <= 0 ? `the cost limit of $${costMax} is reached` : 'claude plugin eval stopped before the end (cost or usage limit)');
    }
  }
  return end(null);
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
  const cases = loadCases(root, hidden, skills);
  const unreadable = hidden && hiddenProblem(hidden);
  const problems = unreadable ? [unreadable] : checkCases({ root, settings, skills: all, known: null, hidden, only: skills }).errors;
  const count = (skill, isHidden) => cases.filter(c => c.skill === skill && c.hidden === isHidden).length;
  const expected = Object.fromEntries(skills.map(s => [s, { practice: count(s, false), hidden: hidden && count(s, true) }]));
  return { commit, damage, skills, hidden, cases, expected, problems };
}

function readState(file) {
  try { return json(file); } catch { return { claudeVersion: null, costUsd: 0, sets: {} }; } // no state yet, or one that cannot be read
}

/** The practice and hidden cases of the skills, each with the key that names it in a run. */
export function loadCases(root, hidden, skills) {
  const load = (dir, isHidden) => listCases(dir).filter(c => skills.includes(c.skill))
    .map(c => ({ ...c, hidden: isHidden, key: `${isHidden ? 'hidden' : 'practice'}/${c.skill}.${c.name}` }));
  return [...load(join(root, 'evals'), false), ...(hidden ? load(join(hidden, 'cases'), true) : [])];
}

/** What the gate needs to know of the cases of one skill, with no name of a hidden one. */
export function caseFacts(root, hidden, skill) {
  const cases = loadCases(root, hidden, [skill]), hiddenCount = cases.filter(c => c.hidden).length;
  return { hash: hashCases(cases), practice: cases.length - hiddenCount, hidden: hiddenCount };
}

/** The scores of two runs compare only when the cases are the same: a hash per skill, which tells nothing about a hidden case. */
export function hashCases(cases) {
  const hash = createHash('sha256');
  for (const c of cases) for (const file of filesOf(c.dir).sort()) hash.update(`\0${c.key}\0${file.slice(c.dir.length)}\0`).update(readFileSync(file));
  return hash.digest('hex');
}

const programOf = env => env.EXAM_CLAUDE_BIN || 'claude';

/** Only one command at a time asks the model. */
function takeTurn(env) {
  const cache = env.EXAM_CACHE_DIR || join(homedir(), '.cache', 'skills-exam-runs'), lock = acquire(join(cache, 'run.lock'));
  return { cache, lock, busy: lock.ok ? null : [INCOMPLETE, { spentUsd: 0, reason: `another exam run is open (process ${lock.pid}): wait for it to end, then run again` }] };
}

async function run(ctx) {
  const { root, settings, flags, env } = ctx;
  const practiceOnly = flags['practice-only'] !== undefined;
  if (practiceOnly && flags['practice-only'] !== 'true') throw new UsageError('--practice-only takes only the value true');
  if (practiceOnly && !flags.hidden) throw new UsageError('--practice-only needs --hidden too: the hidden cases are checked but not run');
  const { cache, lock, busy } = takeTurn(env);
  if (busy) return busy;
  const tmp = mkdtempSync(join(tmpdir(), 'skills-exam-'));
  try {
    const { commit, damage, skills, hidden, cases, expected, problems } = planRun(ctx);
    if (problems.length) return [INCOMPLETE, { run: null, table: null, missing: missingOf(cases, { sets: {} }), spentUsd: 0, reason: problems.join('; ') }];
    const { model, runsPerCase } = settings;
    const folder = join(cache, runName({ commit, damage, skills, hidden: Boolean(hidden), model, runsPerCase }, cases));
    mkdirSync(join(folder, 'raw'), { recursive: true });
    const stateFile = join(folder, 'state.json');
    const state = readState(stateFile);
    const plugin = buildPlugin(tmp, root, commit, damage);
    const asked = practiceOnly ? cases.filter(c => !c.hidden) : cases;
    const { stopped, spentUsd } = await fill({ state, cases: asked, skills, settings, plugin, folder, costMax: flags['cost-max'] ?? settings.costMaxUsd,
      claude: programOf(env), save: () => writeJson(stateFile, state) });
    const entries = hashEntries(plugin, HASHED_PARTS.filter(p => existsSync(join(plugin, p))).flatMap(p => filesOf(join(plugin, p))).map(f => f.slice(plugin.length + 1)))
      .map(({ path, data }) => ({ path: repoPath(path), data }));
    const table = buildTable({
      commit, model, claudeVersion: state.claudeVersion, damage: damage?.id ?? null, costUsd: state.costUsd, skills, expected, practiceOnly,
      results: cases.filter(c => state.sets[c.key]?.first).map(c => ({ skill: c.skill, name: c.name, hidden: c.hidden, first: state.sets[c.key].first, second: state.sets[c.key].second ?? null })),
      hashes: Object.fromEntries(skills.map(s => [s, hashSkill(s, entries)])),
      caseHashes: Object.fromEntries(skills.map(s => [s, hashCases(cases.filter(c => c.skill === s))])),
    });
    writeJson(join(folder, practiceOnly ? 'practice.json' : 'table.json'), table); // a practice exam never replaces the whole table
    writeJson(join(folder, 'run.json'), { commit, hidden });
    const reason = table.complete ? null : stopped ?? (hidden ? 'some cases have no full result: run the same command again' : 'the hidden cases were not run: give --hidden <folder>');
    return [table.complete ? OK : INCOMPLETE, { run: folder, table, missing: missingOf(asked, state), spentUsd, reason, ...(stopped === USAGE_LIMIT && { usageLimit: true }) }];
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

const notComplete = () => [INCOMPLETE, { reason: 'the exam result is not complete: run the same command again first' }];
const savedPath = r => join('results', r.commit, basename(r.folder));
const isSaved = r => gitTry(r.hidden, ['cat-file', '-e', `HEAD:${savedPath(r)}/table.json`]).ok;

function save({ flags }) {
  const r = openRun(flags);
  if (!r.table.complete) return notComplete();
  if (!existsSync(join(r.hidden, 'cases'))) return [INCOMPLETE, { reason: 'the hidden folder of this run cannot be read' }];
  const path = savedPath(r);
  if (!isSaved(r)) {
    if (git(r.hidden, 'status', '--porcelain').trim()) return [FAILED, { reason: 'the hidden folder has other changes: commit them first' }];
    cpSync(r.folder, join(r.hidden, path), { recursive: true });
    git(r.hidden, 'add', '--force', '--', path);
    const done = gitTry(r.hidden, ['commit', '--quiet', '-m', `Exam result of ${r.commit.slice(0, 12)}${r.table.damage ? ` with damage ${r.table.damage}` : ''}`]);
    if (!done.ok) { // leave the folder as it was, so the next save starts clean
      gitTry(r.hidden, ['rm', '-r', '--quiet', '--cached', '--', path]);
      rmSync(join(r.hidden, path), { recursive: true, force: true });
      return [FAILED, { reason: 'the hidden folder refused the commit: run git commit there by hand to see why' }];
    }
  }
  return [OK, { path, commit: git(r.hidden, 'rev-parse', 'HEAD').trim() }];
}

function baseline({ root, settings, flags }) {
  const r = openRun(flags);
  if (!r.table.complete) return notComplete();
  if (r.table.damage) return [FAILED, { reason: `the run used damage ${r.table.damage}` }];
  const file = baselineFile(root), absent = skillNames(root, r.commit).filter(s => !Object.hasOwn(r.table.skills, s));
  if (absent.length && !existsSync(file)) return [FAILED, { reason: `the run has no result for ${absent.join(', ')}, and there is no baseline yet` }];
  if (!isSaved(r)) return [FAILED, { reason: 'the raw output is not saved: run exam.mjs save first' }];
  const scored = Object.keys(r.table.skills), moved = scored.filter(skill => caseFacts(root, r.hidden, skill).hash !== r.table.skills[skill].caseHash);
  if (moved.length) return [FAILED, { reason: `the cases of ${moved.join(', ')} changed after the run: run the exam again` }];
  const unfit = scored.map(skill => bareProblem(root, r.hidden, skill, { model: r.table.model, runs: settings.runsPerCase })).filter(Boolean);
  if (unfit.length) return [FAILED, { reason: `${unfit.join('; ')}. A score needs cases that fail with no skill: see exam.mjs bare` }];
  if (!absent.length) writeJson(file, r.table);
  else { // a run of some skills renews only their rows; each row then names its own commit
    const old = json(file), other = otherSetup(r.table, old);
    if (other.length) return [FAILED, { reason: `${other.join('; ')}: make a baseline of all skills` }];
    const rows = Object.entries(r.table.skills).map(([skill, row]) => [skill, { ...row, commit: r.commit }]);
    const all = { ...old.skills, ...Object.fromEntries(rows) };
    writeJson(file, { ...old, skills: Object.fromEntries(Object.keys(all).sort().map(skill => [skill, all[skill]])) });
  }
  return [OK, { file, skills: Object.keys(r.table.skills).length }];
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
  const entries = hashEntries(root, lines(git(root, 'ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', ...TEXT_FOLDERS)));
  const stale = Object.keys(table.skills).filter(s => table.skills[s].hash !== hashSkill(s, entries)).sort();
  if (stale.length) return [FAILED, { stale }];
  return table.complete ? [OK, { stale }] : [INCOMPLETE, { stale, reason: 'the table is not complete' }];
}

// ---- the check with no skill (ADR 0045)

const bareFile = root => join(root, 'tools', 'exam', 'bare.json');
const readBare = file => (existsSync(file) ? json(file) : {});
const hashed = cases => cases.map(c => ({ ...c, hash: hashCases([c]) }));
const isSkillGrader = file => basename(resolve(file, '..')) === 'graders' && file.endsWith('.md') && asksForSkill(readFileSync(file, 'utf8'));

/** Why the cases of a skill cannot give a score, or null. The hidden ones are judged by their public line, so no name can show. */
function bareProblem(root, hidden, skill, setup) {
  const bare = readBare(bareFile(root)), cases = hashed(loadCases(root, hidden, [skill])), secret = cases.filter(c => c.hidden);
  const { weak, open: unchecked } = judge(cases.filter(c => !c.hidden), bare.practice ?? {}, setup), line = bare.hidden?.[skill];
  const names = list => list.map(c => `${c.skill}/${c.name}`).join(', '), out = [];
  if (weak.length) out.push(`${names(weak)} also pass with no skill`);
  if (unchecked.length) out.push(`${names(unchecked)} not checked with no skill`);
  if (line?.hash !== hashCases(secret) || line.model !== setup.model) out.push('its hidden cases are not checked with no skill');
  else if (line.weak) out.push(`${line.weak} of its hidden cases also pass with no skill`);
  return out.length ? `${skill}: ${out.join(', ')}` : null;
}

/** Problems that make a run useless, found before any call. */
function bareRefusals({ root, settings, all, only, hidden, cases }) {
  const { errors } = checkCases({ root, settings: { ...settings, practiceMin: 0, hiddenCount: 0 }, skills: all, known: null, hidden, only });
  const onlySkill = c => { // checkCases names a case with no grader
    const graders = filesOf(c.dir).filter(f => basename(resolve(f, '..')) === 'graders' && f.endsWith('.md'));
    return graders.length > 0 && graders.every(isSkillGrader);
  };
  const label = c => (c.hidden ? `hidden case of ${c.skill}` : `${c.skill}/${c.name}`);
  return [...errors, ...cases.filter(onlySkill).map(c => `${label(c)}: its graders only ask if the skill was used: add one that reads the answer`)];
}

/** Commits only bare.json, whatever else the hidden repo holds. -> did it work */
function commitBare(hidden) {
  const changed = gitTry(hidden, ['status', '--porcelain', '--ignored', '--', 'bare.json']);
  if (changed.ok && !changed.out.trim()) return true;
  return gitTry(hidden, ['add', '--force', '--', 'bare.json']).ok && gitTry(hidden, ['commit', '--quiet', '-m', 'Results of the cases with no skill', '--', 'bare.json']).ok;
}

async function bare({ root, settings, flags, env }) {
  const hidden = resolve(flags.cwd, flags.hidden), unreadable = hiddenProblem(hidden), all = skillNames(root, null), { model, runsPerCase } = settings, setup = { model, runs: runsPerCase };
  if (unreadable) return [INCOMPLETE, { spentUsd: 0, reason: unreadable }];
  if (flags.skill && !all.includes(flags.skill)) throw new UsageError(`there is no skill ${flags.skill}`);
  const { cache, lock, busy } = takeTurn(env);
  if (busy) return busy;
  const plugin = mkdtempSync(join(tmpdir(), 'skills-exam-')), folder = join(cache, 'bare');
  try {
    const skills = flags.skill ? [flags.skill] : all, cases = hashed(loadCases(root, hidden, all)), asked = cases.filter(c => skills.includes(c.skill));
    const refusals = bareRefusals({ root, settings, all, only: flags.skill ? skills : null, hidden, cases: asked });
    if (refusals.length) return [FAILED, { spentUsd: 0, reason: refusals.join('; ') }];
    if (!cases.some(c => c.hidden)) return [INCOMPLETE, { spentUsd: 0, reason: 'the hidden folder has no case: is it the whole repo?' }];
    mkdirSync(join(folder, 'raw'), { recursive: true });
    mkdirSync(join(plugin, '.claude-plugin'));
    writeJson(join(plugin, '.claude-plugin', 'plugin.json'), EMPTY_PLUGIN);
    const side = isHidden => cases.filter(c => c.hidden === isHidden), own = join(hidden, 'bare.json');
    const practice = { ...readBare(bareFile(root)).practice }, secret = { ...readBare(own).cases };
    const weakTexts = { ...readBare(own).weakTexts }, textOf = c => `${model} ${hashCases([{ ...c, key: '' }])}`; // never shrinks: an undone or renamed text gets no second try
    const store = (c, { runs, passed }) => { (c.hidden ? secret : practice)[`${c.skill}/${c.name}`] = { hash: c.hash, model, runs, passed }; };
    const judged = list => {
      const parts = [true, false].map(h => judge(list.filter(c => c.hidden === h), h ? secret : practice, setup));
      return { weak: parts.flatMap(p => p.weak), open: parts.flatMap(p => p.open) };
    };
    const saveAll = () => {
      const publicLines = all.map(s => { const mine = side(true).filter(c => c.skill === s); return [s, hiddenLine(mine, secret, setup, hashCases(mine))]; });
      writeJson(own, { version: BARE_VERSION, cases: keepTrue(side(true), secret, setup), weakTexts });
      writeJson(bareFile(root), { version: BARE_VERSION, practice: keepTrue(side(false), practice, setup), hidden: Object.fromEntries(publicLines.filter(([, line]) => line)) });
    };
    const costMax = flags['cost-max'] ?? settings.costMaxUsd, limit = `the cost limit of $${costMax} is reached`;
    let left = costMax, ran = 0, stopped = null, isPriced = true;
    for (const c of judged(cases).open) if (weakTexts[textOf(c)]?.runs === runsPerCase) store(c, weakTexts[textOf(c)]);
    saveAll(); // also when no case is open: the results of removed cases go
    for (const skill of skills) {
      const need = judged(asked.filter(c => c.skill === skill)).open;
      if (!need.length) continue;
      if (left <= 0) { stopped = limit; break; }
      const { data, problem } = await evalCases({ plugin, folder, settings, cases: need, left, claude: programOf(env), copies: f => !isSkillGrader(f) });
      if (problem) { stopped = problem; isPriced = false; break; }
      left -= data.costUsd;
      for (const c of need) {
        const runs = readRuns(runsOf(data, c), runsPerCase);
        if (!runs?.every(r => typeof r.passed === 'boolean')) continue;
        const result = { runs: runs.length, passed: runs.filter(r => r.passed).length };
        store(c, result);
        if (isWeak(result)) weakTexts[textOf(c)] = result;
        ran++;
      }
      saveAll();
      if (need.some(c => isLimited(runsOf(data, c)))) stopped = USAGE_LIMIT;
      else if (data.partial) stopped = left <= 0 ? limit : 'claude plugin eval stopped before the end (cost or usage limit)';
      if (stopped) break;
    }
    if (!commitBare(hidden)) stopped = [stopped, 'the hidden folder refused the commit of bare.json: run git commit there by hand to see why'].filter(Boolean).join('; ');
    const end = judged(asked), weak = shown(end.weak), missing = shown(end.open);
    const reason = stopped ?? (!isEmpty(missing) ? 'some cases have no result: run the same command again' : isEmpty(weak) ? null : 'some cases also pass with no skill: rewrite them, then run the same command again');
    const code = stopped || !isEmpty(missing) ? INCOMPLETE : isEmpty(weak) ? OK : FAILED;
    return [code, { ran, weak, missing, spentUsd: isPriced ? costMax - left : null, reason, ...(stopped === USAGE_LIMIT && { usageLimit: true }) }];
  } finally {
    rmSync(plugin, { recursive: true, force: true });
    lock.release();
  }
}

/** For CI: needs no hidden folder and no model. */
function bareCheck({ root, settings }) {
  const r = judge(hashed(loadCases(root, null, skillNames(root, null))), readBare(bareFile(root)).practice ?? {}, { model: settings.model, runs: settings.runsPerCase });
  const weak = shown(r.weak).practice, missing = shown(r.open).practice, isGood = !weak.length && !missing.length;
  return [isGood ? OK : FAILED, { weak, missing, reason: isGood ? null : 'each practice case needs a result that fails with no skill: rewrite the weak ones, then run exam.mjs bare' }];
}

// ---- the monthly refresh (ADR 0048)

const NAME_RE = /^\w[\w.-]*$/;

/** Why the cases of this skill in a repo cannot change now, or null. */
function busyReason(dir, path, what) {
  const shallow = gitTry(dir, ['rev-parse', '--is-shallow-repository']), changes = gitTry(dir, ['status', '--porcelain', '--ignored', '--', path]);
  if (!shallow.ok || !changes.ok) return `${what} is not in a git repo`;
  if (shallow.out.trim() !== 'false') return `${what} is in a shallow clone, which does not show the age of a case: run git fetch --unshallow there`;
  return changes.out.trim() ? `${what} has other changes: commit them first` : null;
}

/** The UTC day of the commit that added a case, or null. */
function dayAdded(dir, path) {
  const seconds = Number(gitTry(dir, ['log', '-1', '--no-renames', '--diff-filter=A', '--format=%ct', '--', `${path}/prompt.md`]).out); // 0 or NaN: git never saw it
  return seconds ? new Date(seconds * 1000).toISOString().slice(0, 10) : null;
}

/** Would git not see a file of this case at its new place? */
const isIgnored = (repo, dir, to) => gitTry(repo, ['check-ignore', '--', ...filesOf(dir).map(f => `${to}/${f.slice(dir.length + 1)}`)]).ok;

/** The practice cases of a skill for which a round passed: they show that an old mistake does not come back. */
function solvedCases(root, skill) {
  const dir = join(root, 'docs', 'wiki', 'experiments');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith('.md')).map(f => parsePage(readFileSync(join(dir, f), 'utf8')).data).filter(p => p.verdict === 'pass' && p.skill === skill).map(p => p.case);
}

/** The errors of the format of the new case alone, from a copy with the folders of the hidden repo. */
function newCaseErrors({ source, skill, name, settings, skills }) {
  const tmp = mkdtempSync(join(tmpdir(), 'skills-exam-'));
  try {
    cpSync(source, join(tmp, 'cases', skill, name), { recursive: true });
    return checkCases({ root: tmp, settings: { ...settings, practiceMin: 0, hiddenCount: 0 }, skills, known: null, hidden: tmp }).errors;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

/** Reads and checks all, and changes nothing -> { reason } or the plan. No reason names a hidden case. */
function planRefresh({ root, settings, flags }) {
  const hidden = resolve(flags.cwd, flags.hidden), source = resolve(flags.cwd, flags.new), name = basename(source), { skill } = flags, skills = skillNames(root, null);
  if (!skills.includes(skill)) return { reason: 'there is no such skill' };
  if (hiddenProblem(hidden)) return { reason: hiddenProblem(hidden) };
  if (!existsSync(join(source, 'prompt.md')) || lstatSync(source).isSymbolicLink() || !NAME_RE.test(name)) return { reason: 'the new folder is not a case: it needs a real folder with a prompt.md and a name of letters, digits, - and _' };
  const busy = busyReason(root, `evals/${skill}`, `evals/${skill}/`) ?? busyReason(hidden, `cases/${skill}`, `the hidden folder of ${skill}`);
  if (busy) return { reason: busy };
  const all = loadCases(root, hidden, skills), errors = newCaseErrors({ source, skill, name, settings, skills });
  if (errors.length) return { reason: errors.join('; ') };
  if (all.some(c => c.skill === skill && c.name === name)) return { reason: `${skill} already has a case with the name of the new one` };
  if (all.some(c => readCase(c).prompt === readCase({ dir: source }).prompt)) return { reason: 'another case already has the prompt of the new one' };
  const mine = all.filter(c => c.skill === skill).map(c => ({ ...c, age: c.hidden ? dayAdded(hidden, `cases/${skill}/${c.name}`) : dayAdded(root, `evals/${skill}/${c.name}`) }));
  if (mine.some(c => !c.age)) return { reason: `git does not know when a case of ${skill} was added` };
  const practice = mine.filter(c => !c.hidden), [oldest = null] = byAge(mine.filter(c => c.hidden));
  if (oldest && practice.some(c => c.name === oldest.name)) return { reason: `the oldest hidden case of ${skill} has the name of a practice case: rename it in the hidden folder and commit it` };
  if (oldest && filesOf(oldest.dir).some(f => findPrivate(readFileSync(f, 'utf8')).length)) return { reason: `the oldest hidden case of ${skill} holds private text, and it would become public: write it again and commit it` };
  const into = oldest && `evals/${skill}/${oldest.name}`;
  if (oldest && (existsSync(join(root, into)) || isIgnored(root, oldest.dir, into))) return { reason: `the oldest hidden case of ${skill} cannot go to evals/${skill}/: a file has its name, or git ignores it there` };
  if (isIgnored(hidden, source, `cases/${skill}/${name}`)) return { reason: 'git ignores the new case in the hidden folder' };
  if (existsSync(join(hidden, 'cases', skill, name))) return { reason: 'a file in the hidden folder has the name of the new case' };
  const stay = [...solvedCases(root, skill), oldest?.name], gone = surplus(oldest ? [...practice, oldest] : practice, stay);
  return { copies: [[source, join(hidden, 'cases', skill, name)], ...(oldest ? [[oldest.dir, join(root, into)]] : [])], oldest, gone, practice: practice.length + Number(Boolean(oldest)) - gone.length, hidden: mine.length - practice.length + Number(!oldest) };
}

function refresh(ctx) {
  const { root, flags } = ctx, { skill } = flags, file = join(root, 'tools', 'exam', 'refresh.json');
  let days = null;
  try { days = parseDays(existsSync(file) ? readFileSync(file, 'utf8') : null); } catch (e) { return [FAILED, { reason: e.message }]; }
  const { reason, copies, oldest, gone, practice, hidden } = planRefresh(ctx);
  if (reason) return [FAILED, { reason }];
  try { for (const [from, to] of copies) cpSync(from, to, { recursive: true }); } catch (e) { // copies first: a stop in the middle loses no case
    for (const [, to] of copies) rmSync(to, { recursive: true, force: true });
    throw e;
  }
  for (const c of [oldest, ...gone].filter(Boolean)) rmSync(c.dir, { recursive: true });
  writeJson(file, writeDays({ ...days, [skill]: new Date().toISOString().slice(0, 10) }));
  return [OK, { skill, moved: oldest?.name ?? null, removed: gone.map(c => c.name), practice, hidden }];
}

// ---- command line

const COMMANDS = {
  open: { run: open, may: ['hidden'] },
  close: { run: close },
  check: { run: check, may: ['hidden'] },
  run: { run, must: ['commit'], may: ['skill', 'hidden', 'damage', 'cost-max', 'practice-only'] },
  save: { run: save, must: ['run'] },
  baseline: { run: baseline, must: ['run'] },
  compare: { run: compare, must: ['run'] },
  'table-check': { run: tableCheck, must: ['file'] },
  bare: { run: bare, must: ['hidden'], may: ['skill', 'cost-max'] },
  'bare-check': { run: bareCheck },
  refresh: { run: refresh, must: ['hidden', 'skill', 'new'] },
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

async function answer(argv, { cwd = process.cwd(), env = process.env } = {}) {
  try {
    const { command, flags } = parseFlags(argv[0], argv.slice(1));
    const root = git(cwd, 'rev-parse', '--show-toplevel').trim();
    return await command.run({ root, settings: loadSettings(root), flags: { ...flags, cwd }, env });
  } catch (e) {
    if (e instanceof UsageError || e instanceof SettingsError) return [USAGE, { reason: e.message }];
    // the message of an unexpected error can hold the path of a hidden case: say only its kind
    return [INCOMPLETE, { reason: `unexpected error ${e.code ?? e.name}` }];
  }
}

/** -> { code, out }: the exit code and the object to print. */
export async function main(...args) {
  const [code, out] = await answer(...args);
  return { code, out: { ok: code === OK, ...out } };
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const { code, out } = await main(process.argv.slice(2));
  console.log(JSON.stringify(out));
  if (out.reason) console.error(out.reason);
  process.exitCode = code;
}
