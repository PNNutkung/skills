// Pure score code of the exam (ADR 0035: Model, Baseline, Proof, Catch): hash a skill, build a score table, compare it with the baseline.
import { createHash } from 'node:crypto';

export const TABLE_VERSION = 1;
const LEAVE_OUT_RE = /(\.test\.(mjs|py)$)|(^|\/)fixtures\/|(^|\/)evals\.json$/;
const RULE_RE = /^rules\/[^/]+\.md$/;
const DROP_MAX = 1 / 3; // a case that always passed is dropped when at most 1 of 3 runs passes now

const round = n => Math.round(n * 1e4) / 1e4;
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

/** What a reader of the skill gets: its files and the rules, with no tests, fixtures or old evals. */
export function hashSkill(name, entries) {
  const hash = createHash('sha256');
  const used = new Map(entries.filter(({ path }) => (path.startsWith(`skills/${name}/`) || RULE_RE.test(path)) && !LEAVE_OUT_RE.test(path)).map(({ path, data }) => [path, data]));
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

export function buildTable({ commit, model, claudeVersion, damage, costUsd, skills, results, hashes, caseHashes = {}, expected }) {
  let complete = skills.length > 0;
  const rows = {};
  for (const skill of skills) {
    const mine = results.filter(r => r.skill === skill);
    const practice = mine.filter(r => !r.hidden), hidden = mine.filter(r => r.hidden), want = expected[skill];
    const repeated = mine.every(r => !isUnstable(r.first) || r.second);
    if (!want.practice || !want.hidden || practice.length !== want.practice || hidden.length !== want.hidden || !repeated) complete = false;
    rows[skill] = {
      hash: hashes[skill],
      caseHash: caseHashes[skill] ?? null,
      noise: noiseOf(practice),
      practice: {
        ...side(practice),
        unstable: practice.filter(r => isUnstable(r.first)).length,
        cases: Object.fromEntries(practice.map(r => [r.name, round(caseScore(allRuns(r)))])),
      },
      hidden: want.hidden === null ? null : { ...side(hidden), noise: noiseOf(hidden) },
    };
  }
  return { version: TABLE_VERSION, commit, model, claudeVersion, damage, complete, costUsd: round(costUsd), skills: rows };
}

const minor = version => String(version).split('.').slice(0, 2).join('.');

export function compareTables(table, baseline) {
  const errors = [];
  if (!table.complete) errors.push('the exam result is not complete');
  if (!baseline.complete) errors.push('the baseline is not complete');
  if (table.model !== baseline.model) errors.push(`other model: ${table.model}, the baseline used ${baseline.model}`);
  if (minor(table.claudeVersion) !== minor(baseline.claudeVersion)) errors.push(`other Claude Code: ${table.claudeVersion}, the baseline used ${baseline.claudeVersion}`);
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
    const practice = now.practice.score - old.practice.score, hidden = now.hidden.score - old.hidden.score;
    const lower = dropped.length > 0 || practiceMove(-practice) || isMove(-hidden, old.hidden.noise, old.hidden.runs);
    const result = lower ? 'lower' : practiceMove(practice) ? 'higher' : 'same';
    skills[skill] = { result, practice: [old.practice.score, now.practice.score], hidden: [old.hidden.score, now.hidden.score], noise: old.noise, dropped };
  }
  return { ok: Object.values(skills).every(s => s.result !== 'lower'), errors, skills };
}
