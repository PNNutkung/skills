#!/usr/bin/env node
// A round of the proposer (ADR 0040): one problem, one SKILL.md, at most 3 candidates, one page in the wiki. It never calls a model and never merges.
//   next                                      { pick, needsCode, waiting }: reads only origin/main, so a round cannot make its own proof
//   start                                     opens the round for that pick; main must have a practice case that the skill fails
//   candidate --commit SHA                    before each exam: the tokens, the number of candidates and the limits of the gate
//   report --result FILE [--pr N]             the page of the round; FILE is what gate.mjs printed, or the result that it posted
//   report --stopped "<reason>"               the page of a round that ends with no exam result; with no open round, of the problem that next picks,
//                                             so a problem that no case can show does not stay the first one for ever
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { MAIN, capNow, fetchMain, findCommit, isCaseNewer, practiceNames, readChange } from '../exam/change.mjs';
import { UsageError, git, lines } from '../exam/git.mjs';
import { TEXT_FOLDERS, folderOf } from '../exam/places.mjs';
import { Refused } from '../exam/rounds.mjs';
import { parseSettings } from '../exam/settings.mjs';
import { judge, limitReasons } from '../exam/verdict.mjs';
import { parsePage, writePage } from '../../skills/wiki/format.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { choose } from './choose.mjs';
import { answer, onMain, runWhenMain, wholeNumber } from './cli.mjs';
import { REPO_URL, SIGNALS, parseSignals } from './format.mjs';
import { tokensSince } from './tokens.mjs';

export const TOKENS_MAX = 10_000_000;
const PAGES = 'docs/wiki/experiments', SETTINGS = 'tools/exam/settings.json', BASELINE = 'tools/exam/baseline.json';
const NOT_MEASURED = 'not measured';
const SEEN_MAX = 10; // the page has a size limit

// ---- the open round: a file in the git folder, so it is never a part of a change

const roundFile = root => resolve(root, git(root, 'rev-parse', '--git-common-dir').trim(), 'improve-round.json');

function openRound(root) {
  const file = roundFile(root);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { throw new UsageError(`${file} is broken: end the round by hand, then delete the file`); }
}
const saveRound = (root, round) => writeFileSync(roundFile(root), `${JSON.stringify(round, null, 2)}\n`);

function needRound(root) {
  const round = openRound(root);
  if (!round) throw new Refused('no round is open: run improve.mjs start');
  return round;
}

// ---- main

const pagesOnMain = root => lines(git(root, 'ls-tree', '-z', '--name-only', MAIN, '--', `${PAGES}/`)).filter(p => p.endsWith('.md')).map(p => parsePage(onMain(root, p)).data);

function chosen(root) {
  fetchMain(root);
  const { signals, errors } = parseSignals(onMain(root, SIGNALS) ?? '');
  if (errors.length) throw new Refused(...errors.map(e => `${SIGNALS}:${e.line} on main: ${e.why}`));
  return choose({ signals, pages: pagesOnMain(root) });
}

const settingsOf = root => parseSettings(onMain(root, SETTINGS) ?? '', SETTINGS);
/** The cap without the merged cuts: they are only on GitHub, and the gate looks at them before it pays for an exam. */
const capOf = (root, settings) => capNow(root, settings, []);

// ---- commands

function next({ root }) {
  const round = openRound(root);
  return { ...chosen(root), ...(round && { round }) };
}

/** Why main has no proof that the skill fails the problem, or null. */
function caseReason(root, { skill, problem }) {
  const path = `evals/${skill}/${problem}`, todo = `an exam session writes the practice case ${path}/ and renews the baseline row of ${skill}, in a pull request that Nut merges`;
  if (!practiceNames(root, skill).includes(problem)) return `main has no practice case ${path}/: ${todo}`;
  const score = JSON.parse(onMain(root, BASELINE)).skills[skill]?.practice.cases[problem];
  if (score === undefined || isCaseNewer(root, skill)) return `the baseline does not know the case ${path}/ of today: ${todo}`;
  return score < 1 ? null : `${skill} passes ${path}/ on main: either ${todo}, with a case that shows the problem, or report --stopped puts the problem aside`;
}

const newRound = ({ problem, skill, seen }, now) => ({ problem, skill, seen, startedAt: now.toISOString(), candidates: [] });

function start({ root, now }) {
  const open = openRound(root);
  if (open) throw new Refused(`the round for ${open.problem} is open: go on with candidate, or end it with report`);
  const { pick } = chosen(root);
  if (!pick) throw new Refused('no problem counts: there is nothing to do');
  const reason = caseReason(root, pick);
  if (reason) throw new Refused(reason);
  const round = newRound(pick, now), { problem, skill } = round;
  saveRound(root, round);
  return { round, edit: `${folderOf(skill)}/SKILL.md`, case: `evals/${skill}/${problem}` };
}

const tokensOf = (root, round, { env, now }) => tokensSince({ root, env, from: round.startedAt, now });

function tokenReason(tokens) {
  if (tokens === null) return 'the tokens of this round cannot be counted: no transcript of a session in this folder can be read';
  return tokens > TOKENS_MAX ? `${tokens} tokens, the limit is ${TOKENS_MAX}: end the round with report --stopped` : null;
}

function candidate({ root, env, now, flags }) {
  const round = needRound(root);
  fetchMain(root);
  const commit = findCommit(root, flags.commit), settings = settingsOf(root), change = readChange(root, commit), tokens = tokensOf(root, round, { env, now });
  const candidates = [...new Set([...round.candidates, commit])];
  const reasons = [
    tokenReason(tokens),
    ...limitReasons({ ...change, candidates: candidates.length, spentUsd: 0 }, settings.loop, capOf(root, settings)),
    change.skill && change.skill !== round.skill ? `the round is for ${round.skill}, this commit changes ${change.skill}` : null,
    change.stale,
  ].filter(Boolean);
  if (reasons.length) throw new Refused(...reasons);
  saveRound(root, { ...round, candidates });
  return { commit, candidates: candidates.length, tokens };
}

// ---- the report

function readResult(file) {
  let given = null;
  try { given = JSON.parse(readFileSync(file, 'utf8')); } catch { /* refused below */ }
  if (typeof given?.commit !== 'string') throw new UsageError(`${file} is not what gate.mjs printed or posted: it has no commit`);
  return given;
}

/** The verdict of a gate output, or of a posted result, which holds only the scores. */
function verdictOf(root, given) {
  if (given.verdict) return given.verdict;
  if (given.practice?.ok === false) return given.practice;
  if (!given.before || !given.after) throw new Refused('the exam did not finish: run gate.mjs final first');
  const settings = settingsOf(root), { commit, before, after, cutCase = null, candidates, spentUsd } = given;
  return judge({ change: { ...readChange(root, findCommit(root, commit), { cutCase }), candidates, spentUsd }, before, after, limits: settings.loop, cap: capOf(root, settings) });
}

/** "0.67 -> 1" for the practice or the hidden side: only totals, never a hidden name. */
function scoreOf({ before, after }, skill, side) {
  const [old, now] = [before, after].map(t => t?.skills?.[skill]?.[side]?.score);
  return old === undefined || now === undefined ? NOT_MEASURED : `${old} -> ${now}`;
}

function examined(root, round, file) {
  const given = readResult(file), tables = given.result ?? given;
  if (!round.candidates.includes(given.commit)) throw new Refused(`${given.commit.slice(0, 12)} is not a candidate of this round`);
  const { ok, kind, reasons } = verdictOf(root, given);
  return {
    verdict: ok ? 'pass' : 'refused', kind: kind ?? 'none', reasons, commit: given.commit, costUsd: given.spentUsd ?? 0,
    practice: scoreOf(tables, round.skill, 'practice'), hidden: scoreOf(tables, round.skill, 'hidden'),
  };
}

const stopped = (round, reason) => ({ verdict: 'stopped', kind: 'none', reasons: [reason], commit: round.candidates.at(-1) ?? 'none', costUsd: 0, practice: NOT_MEASURED, hidden: NOT_MEASURED });

const cell = v => String(v).replace(/\s+/g, ' ').replaceAll('|', '\\|');
const tableOf = (head, rows) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n');

function pageOf({ n, round, result, pr, tokens, needsCode, now }) {
  const { verdict, kind, reasons, commit, practice, hidden, costUsd } = result;
  const data = { type: 'experiment', date: now.toISOString().slice(0, 10), skill: round.skill, kind, case: round.problem, commit, pr, verdict, reasons: reasons.join('; ') || 'none', practice, hidden, costUsd };
  const results = { try: `round ${n} for ${round.problem}`, verdict: [verdict, ...reasons].join('; '), change: kind, candidates: round.candidates.length, practice, 'hidden (total)': hidden, 'exam cost': `$${costUsd}`, 'tokens of the proposer': tokens ?? 'unknown' };
  return writePage(data, [
    `## Problem\n\n${round.seen.slice(-SEEN_MAX).map(s => `- ${s.text} ([proof](${s.proof}))`).join('\n')}`,
    `## Change\n\n${commit === 'none' ? 'None.' : `The commit that counts: [${commit.slice(0, 12)}](${REPO_URL}/commit/${commit})`}`,
    `## Result\n\n${tableOf(['what', 'value'], Object.entries(results))}`,
    `## Needs code\n\n${needsCode.length ? tableOf(['problem', 'skill', 'pull requests', 'newest proof'], needsCode.map(p => [p.problem, p.skill, p.times, `[proof](${p.proof})`])) : 'None.'}`,
  ].join('\n\n'));
}

function freeNumber(root, problem) {
  let n = 1;
  while (existsSync(join(root, PAGES, `${problem}-${n}.md`)) || onMain(root, `${PAGES}/${problem}-${n}.md`) !== null) n++;
  return n;
}

function writeExperiment(root, name, text) {
  const folder = mkdtempSync(join(tmpdir(), 'improve-'));
  try {
    const body = join(folder, 'page.md');
    writeFileSync(body, text);
    const { code, out } = wiki(['page', '--name', name, '--body', body], { cwd: root });
    if (code) throw new Refused(...out.errors);
    return out.file;
  } finally { rmSync(folder, { recursive: true, force: true }); }
}

function report({ root, cwd, env, now, flags }) {
  if ((flags.result === undefined) === (flags.stopped === undefined)) throw new UsageError('report: give --result FILE or --stopped "<reason>"');
  const { pick, needsCode } = chosen(root), aside = flags.stopped !== undefined && pick ? newRound(pick, now) : null;
  const round = openRound(root) ?? aside ?? needRound(root);
  const pr = flags.pr === undefined ? 'none' : `${REPO_URL}/pull/${wholeNumber(flags.pr, 'pr')}`;
  const result = flags.stopped === undefined ? examined(root, round, resolve(cwd, flags.result)) : stopped(round, flags.stopped);
  if (result.verdict === 'pass' && pr === 'none') throw new Refused('a passed round has a pull request: give --pr N');
  const base = git(root, 'merge-base', MAIN, 'HEAD').trim(), changed = lines(git(root, 'diff', '--name-only', '-z', base, '--', ...TEXT_FOLDERS));
  if (result.verdict !== 'pass' && changed.length) throw new Refused(`the round did not pass, and the branch still changes ${changed.join(', ')}: take that back first, the pull request has only the page`);
  const n = freeNumber(root, round.problem);
  const file = writeExperiment(root, `${round.problem}-${n}`, pageOf({ n, round, result, pr, tokens: tokensOf(root, round, { env, now }), needsCode, now }));
  rmSync(roundFile(root), { force: true });
  return { file, verdict: result.verdict, reasons: result.reasons, needsCode };
}

const COMMANDS = {
  next: { run: next },
  start: { run: start },
  candidate: { run: candidate, needs: ['commit'] },
  report: { run: report, takes: ['result', 'stopped', 'pr'] },
};
export const main = (argv, options) => answer(argv, COMMANDS, options);
runWhenMain(import.meta.url, COMMANDS);
