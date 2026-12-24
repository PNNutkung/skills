// Pure score code of the exam (ADR 0035: Model, Baseline, Proof, Catch): hash a skill, build a score table, compare it with the baseline.
import { createHash } from 'node:crypto';
import { folderOf } from './places.mjs';

export const TABLE_VERSION = 1;
const LEAVE_OUT_RE = /(\.test\.(mjs|py)$)|(^|\/)fixtures\/|(^|\/)evals\.json$/;
const RULE_LINK_RE = /(?<![\w.-])rules\/[\w.-]+\.md(?![\w-])/g;
const DROP_MAX = 1 / 3; // a case that always passed is dropped when at most 1 of 3 runs passes now

const round = n => Math.round(n * 1e4) / 1e4;
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

/** What a reader of the skill gets: its files and the rules that its SKILL.md links to, with no tests, fixtures or old evals. */
export function hashSkill(name, entries) {
  const hash = createHash('sha256');
  const folder = folderOf(name), main = entries.find(({ path }) => path === `${folder}/SKILL.md`);
  const rules = new Set(String(main?.data ?? '').match(RULE_LINK_RE));
  const used = new Map(entries.filter(({ path }) => (path.startsWith(`${folder}/`) || rules.has(path)) && !LEAVE_OUT_RE.test(path)).map(({ path, data }) => [path, data]));
  for (const path of [...used.keys()].sort()) {
    const data = used.get(path);
    hash.update(`${Buffer.byteLength(path)}:${path}:${data.length}:`).update(data);
  }
  return hash.digest('hex');
}

/** The part of the runs that passed. A run that is only partly right did not pass, so it weighs as much as any other failed run. */
export const caseScore = runs => mean(runs.map(r => Number(r.passed)));
export const isUnstable = runs => new Set(runs.map(r => r.passed)).size > 1;
const allRuns = r => [...r.first, ...(r.second ?? [])];

function side(results) {
  if (!results.length) return { score: null, runs: 0 };
  return { score: round(mean(results.map(r => caseScore(allRuns(r))))), runs: results.reduce((n, r) => n + allRuns(r).length, 0) };
}

/** How far the score of a side can move with no change in the text: the moves between two sets, added up so that two of them never cancel. */
function noiseOf(results) {
  if (!results.length) return 0;
  return round(mean(results.map(r => Math.abs(caseScore(r.first) - caseScore(r.second ?? r.first)))));
}

export function buildTable({ commit, model, claudeVersion, damage, costUsd, skills, results, hashes, caseHashes = {}, expected, practiceOnly = false }) {
  let complete = skills.length > 0;
  const rows = {};
  for (const skill of skills) {
    const mine = results.filter(r => r.skill === skill && !(practiceOnly && r.hidden));
    const practice = mine.filter(r => !r.hidden), hidden = mine.filter(r => r.hidden), want = expected[skill];
    const repeated = mine.every(r => !isUnstable(r.first) || r.second);
    const isWhole = (side, count) => count > 0 && side.length === count;
    if (!isWhole(practice, want.practice) || !(practiceOnly || isWhole(hidden, want.hidden)) || !repeated) complete = false;
    rows[skill] = {
      hash: hashes[skill],
      caseHash: caseHashes[skill] ?? null,
      noise: noiseOf(practice),
      practice: {
        ...side(practice),
        unstable: practice.filter(r => isUnstable(r.first)).length,
        cases: Object.fromEntries(practice.map(r => [r.name, round(caseScore(allRuns(r)))])),
      },
      hidden: practiceOnly || want.hidden === null ? null : { ...side(hidden), noise: noiseOf(hidden) },
    };
  }
  return { version: TABLE_VERSION, commit, model, claudeVersion, damage, complete, ...(practiceOnly && { practiceOnly }), costUsd: round(costUsd), skills: rows };
}

const minor = version => String(version).split('.').slice(0, 2).join('.');

/** Is Claude Code `a` an older minor version than `b`? */
export const isOlder = (a, b) => minor(a).localeCompare(minor(b), 'en', { numeric: true }) < 0;

/** Why the scores of two tables cannot stand side by side: another model or another minor version of Claude Code. */
export function otherSetup(table, baseline) {
  const errors = [];
  if (table.model !== baseline.model) errors.push(`other model: ${table.model}, the baseline used ${baseline.model}`);
  if (minor(table.claudeVersion) !== minor(baseline.claudeVersion)) errors.push(`other Claude Code: ${table.claudeVersion}, the baseline used ${baseline.claudeVersion}`);
  return errors;
}

export function compareTables(table, baseline, { practiceOnly = false } = {}) {
  const errors = [];
  if (!practiceOnly && table.practiceOnly) errors.push('the table has practice results only');
  if (!practiceOnly && baseline.practiceOnly) errors.push('the baseline has practice results only');
  if (!table.complete) errors.push('the exam result is not complete');
  if (!baseline.complete) errors.push('the baseline is not complete');
  errors.push(...otherSetup(table, baseline));
  for (const skill of Object.keys(table.skills)) {
    if (!Object.hasOwn(baseline.skills, skill)) errors.push(`${skill} has no baseline`);
    else if (table.skills[skill].caseHash !== baseline.skills[skill].caseHash) errors.push(`the cases of ${skill} are not the ones of the baseline: make a new baseline`);
  }
  if (errors.length) return { ok: false, errors, skills: {} };
  const skills = {};
  for (const [skill, now] of Object.entries(table.skills)) {
    const old = baseline.skills[skill];
    // one failed run is never a proof, so a change must be more than the noise and more than the weight of one run
    const isMove = (change, noise, runs) => round(change) > round(Math.max(noise, 1 / runs));
    const practiceMove = change => isMove(change, old.noise, old.practice.runs);
    const dropped = Object.keys(old.practice.cases).filter(c => old.practice.cases[c] === 1 && round(now.practice.cases[c]) <= round(DROP_MAX)).sort();
    const practice = now.practice.score - old.practice.score;
    const hidden = practiceOnly ? null : [old.hidden.score, now.hidden.score];
    const hiddenLower = !practiceOnly && isMove(hidden[0] - hidden[1], old.hidden.noise, old.hidden.runs);
    const lower = dropped.length > 0 || practiceMove(-practice) || hiddenLower;
    const result = lower ? 'lower' : practiceMove(practice) ? 'higher' : 'same';
    skills[skill] = { result, practice: [old.practice.score, now.practice.score], hidden, noise: old.noise, dropped };
  }
  return { ok: Object.values(skills).every(s => s.result !== 'lower'), errors, skills };
}
