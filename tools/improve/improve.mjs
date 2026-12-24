#!/usr/bin/env node
// A round of the proposer (ADR 0040): one problem, one SKILL.md, at most 3 candidates, one page in the wiki. It never calls a model and never merges.
//   next                                      { pick, needsCode, waiting }: reads only origin/main, so a round cannot make its own proof
//   start                                     opens the round for that pick; main must have a practice case that the skill fails
//   candidate --commit SHA                    before each exam: the tokens, the number of candidates and the limits of the gate
//   report --result FILE [--pr N]             the page of the round; FILE is what gate.mjs printed, or the result that it posted
//   report --stopped "<reason>" [--cost USD]  the page of a round that ends with no exam result; with no open round, of the problem that next picks,
//                                             so a problem that no case can show does not stay the first one for ever
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { MAIN, capNow, fetchMain, findCommit, hashAt, isCaseNewer, practiceNames, readChange } from '../exam/change.mjs';
import { UsageError, git, lines } from '../exam/git.mjs';
import { folderOf, isWikiFile } from '../exam/places.mjs';
import { Refused } from '../exam/rounds.mjs';
import { parseSettings } from '../exam/settings.mjs';
import { judge, limitReasons, pickResult, renderComment } from '../exam/verdict.mjs';
import { LIMITS, parsePage, writePage } from '../../skills/wiki/format.mjs';
import { findPrivate } from '../../skills/wiki/private.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { choose } from './choose.mjs';
import { answer, onMain, runWhenMain, wholeNumber } from './cli.mjs';
import { REPO_URL, SIGNALS, parseSignals } from './format.mjs';
import { tokensSince } from './tokens.mjs';

export const TOKENS_MAX = 10_000_000;
const PAGES = 'docs/wiki/experiments', SETTINGS = 'tools/exam/settings.json', BASELINE = 'tools/exam/baseline.json';
const NOT_MEASURED = 'not measured';
const SEEN_MAX = 5, CODE_MAX = 10, REASON_MAX = 400; // the page has a size limit
const ID_ROOM = 200; // bytes: the wiki adds the id

// ---- the open round: a file in the git folder, so it is never a part of a change

const roundFile = root => resolve(root, git(root, 'rev-parse', '--git-common-dir').trim(), 'improve-round.json');

const isText = v => typeof v === 'string' && v !== '';
const isRound = r => Boolean(r) && [r.problem, r.skill, r.startedAt].every(isText) && !Number.isNaN(Date.parse(r.startedAt)) && [r.seen, r.candidates].every(Array.isArray)
  && r.seen.every(s => isText(s?.text) && isText(s.proof)) && r.candidates.every(isText);

function openRound(root) {
  const file = roundFile(root);
  if (!existsSync(file)) return null;
  let round = null;
  try { round = JSON.parse(readFileSync(file, 'utf8')); } catch { /* refused below */ }
  if (!isRound(round)) throw new UsageError('improve-round.json in the git folder is broken: its tokens and candidates cannot be guessed, write the page of the round by hand and delete the file');
  return round;
}
const saveRound = (root, round) => writeFileSync(roundFile(root), `${JSON.stringify(round, null, 2)}\n`);

function needRound(root) {
  const round = openRound(root);
  if (!round) throw new Refused('no round is open: run improve.mjs start');
  return round;
}

// ---- main

/** The front matter of the pages; one that cannot be read stops the command, because its problem would look like a new one. */
function pagesOnMain(root) {
  return lines(git(root, 'ls-tree', '-z', '--name-only', MAIN, '--', `${PAGES}/`)).filter(p => p.endsWith('.md')).map(path => {
    const { data } = parsePage(onMain(root, path));
    if (!isText(data.case) || Number.isNaN(Date.parse(data.date))) throw new Refused(`${path} on main has no case or no date in its front matter: repair it first`);
    return data;
  });
}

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

function baselineOf(root) {
  try { return JSON.parse(onMain(root, BASELINE)) ?? {}; } catch { throw new UsageError(`${BASELINE} on main is not JSON`); }
}

/** Why main has no proof that the skill fails the problem, or null. */
function caseReason(root, { skill, problem }) {
  const path = `evals/${skill}/${problem}`, todo = `an exam session writes the practice case ${path}/ and renews the baseline row of ${skill}, in a pull request that Nut merges`;
  if (!practiceNames(root, skill).includes(problem)) return `main has no practice case ${path}/: ${todo}`;
  const row = baselineOf(root).skills?.[skill], score = row?.practice?.cases?.[problem];
  if (row && row.hash !== hashAt(root, MAIN, skill)) return `the baseline has the score of an older text of ${skill}: an exam session renews its row first`;
  if (!(score >= 0) || !Number.isFinite(score) || isCaseNewer(root, skill)) return `the baseline does not know the case ${path}/ of today: ${todo}`;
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
    ...limitReasons({ ...change, candidates: candidates.length }, settings.loop, capOf(root, settings)), // the gate knows the cost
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
  if (typeof given?.commit !== 'string') throw new UsageError('the result file is not what gate.mjs printed or posted: it has no commit');
  if (!(given.spentUsd >= 0) || !Number.isFinite(given.spentUsd)) throw new UsageError('the result file has no cost (spentUsd)');
  return given;
}

/** The reasons of the exam against this commit, or null when no part of the file says no. */
function refusalOf({ ok, reasons, verdict, practice }) {
  const parts = [{ ok, reasons }, verdict, practice].filter(Boolean), all = [...new Set(parts.flatMap(p => p.reasons ?? []))];
  if (parts.every(p => p.ok === undefined || p.ok === true) && !all.length) return null;
  if (!all.length || !all.every(isText)) throw new UsageError('the result file says no and gives no reasons');
  return all;
}

/** The whole result of a round, read as the gate reads its comment; a missing part or another commit is not a pass. */
function wholeResult(payload, commit) {
  const at = '2000-01-01T00:00:00Z';
  try { return pickResult([{ user: { login: 'x' }, body: renderComment(payload), created_at: at, updated_at: at }], { owner: 'x', commits: [commit] })?.payload ?? null; } catch { return null; }
}

/** Why these tables are not of this commit, or not of the text, the cases and the model of main, or null. The check of the gate in CI has the last word. */
function foreignReason(root, { before, after, change, commit, skill, model }) {
  const old = before.skills[skill], now = after.skills[skill], cases = JSON.stringify(practiceNames(root, skill));
  if (now?.hash !== hashAt(root, commit, skill)) return 'the exam in this file had another text than the commit';
  if (old?.hash !== change.mainHash) return `the exam compared with another text of ${skill} than the one on main`;
  if ([before, after].some(t => t.model !== model)) return `the exam used another model than ${SETTINGS} on main`;
  const row = baselineOf(root).skills?.[skill];
  return [old, now].every(r => r.caseHash === row?.caseHash && JSON.stringify(Object.keys(r.practice.cases).sort()) === cases) ? null : `the exam had other cases of ${skill} than main`;
}

/** Only the scores make a pass, and only of the text of this commit: the words of the file are not enough. */
function verdictOf(root, given, skill) {
  const reasons = refusalOf(given);
  if (reasons) return { ok: false, kind: null, reasons };
  const whole = wholeResult(given.result ?? given, given.commit);
  if (!whole) throw new Refused('the file has no whole result for this commit: after gate.mjs final, take the `result` of the round');
  const commit = findCommit(root, given.commit), settings = settingsOf(root), { before, after, cutCase, candidates, spentUsd } = whole, change = readChange(root, commit, { cutCase });
  const reason = change.stale ?? foreignReason(root, { before, after, change, commit, skill, model: settings.model });
  if (reason) throw new Refused(reason);
  const verdict = judge({ change: { ...change, candidates, spentUsd }, before, after, limits: settings.loop, cap: capOf(root, settings) });
  if (verdict.ok && hashAt(root, 'HEAD', skill) !== after.skills[skill].hash) throw new Refused(`HEAD has another text of ${skill} than the commit of the exam`);
  return verdict;
}

/** "0.67 -> 1" for the practice or the hidden side: only totals, never a hidden name. */
function scoreOf({ before, after }, skill, side) {
  const [old, now] = [before, after].map(t => t?.skills?.[skill]?.[side]?.score);
  return old === undefined || now === undefined ? NOT_MEASURED : `${old} -> ${now}`;
}

function examined(root, round, file) {
  const given = readResult(file), tables = given.result ?? given;
  if (!round.candidates.includes(given.commit)) throw new Refused(`${given.commit.slice(0, 12)} is not a candidate of this round`);
  const { ok, kind, reasons } = verdictOf(root, given, round.skill);
  return {
    verdict: ok ? 'pass' : 'refused', kind: kind ?? 'none', reasons, commit: given.commit, costUsd: Math.max(given.spentUsd, given.result?.spentUsd ?? 0),
    practice: scoreOf(tables, round.skill, 'practice'), hidden: scoreOf(tables, round.skill, 'hidden'),
  };
}

function stopped(round, { stopped: reason, cost }) {
  if (cost === undefined && round.candidates.length) throw new Refused(`the exam of ${round.candidates.length} candidates can have a cost: give --cost <usd>`);
  if (!/^\d+(\.\d+)?$/.test(cost ?? '0')) throw new UsageError('--cost: give an amount in USD');
  return { verdict: 'stopped', kind: 'none', reasons: [reason], commit: round.candidates.at(-1) ?? 'none', costUsd: Number(cost ?? 0), practice: NOT_MEASURED, hidden: NOT_MEASURED };
}

const cell = v => String(v).replace(/\s+/g, ' ').replaceAll('|', '\\|');
const tableOf = (head, rows) => [head, head.map(() => '---'), ...rows].map(r => `| ${r.map(cell).join(' | ')} |`).join('\n');

const shorten = text => { const chars = [...text]; return chars.length > REASON_MAX ? `${chars.slice(0, REASON_MAX).join('')}...` : text; };

function pageOf({ n, round, result, pr, tokens, needsCode, now }) {
  const { verdict, kind, reasons, commit, practice, hidden, costUsd } = result, more = needsCode.length - CODE_MAX;
  const data = { type: 'experiment', date: now.toISOString().slice(0, 10), skill: round.skill, kind, case: round.problem, commit, pr, verdict, reasons: shorten(reasons.join('; ')) || 'none', practice, hidden, costUsd };
  const results = { try: `round ${n} for ${round.problem}`, verdict, change: kind, candidates: round.candidates.length, practice, 'hidden (total)': hidden, 'exam cost': `$${costUsd}`, 'tokens of the proposer': tokens ?? 'unknown' };
  const code = [...needsCode.slice(0, CODE_MAX).map(p => [p.problem, p.skill, p.times, `[proof](${p.proof})`]), ...(more > 0 ? [[`${more} more`, '', '', '`improve.mjs next` lists them']] : [])];
  const page = seen => writePage(data, [
    `## Problem\n\n${round.seen.slice(-seen).map(s => `- ${s.text} ([proof](${s.proof}))`).join('\n')}`,
    `## Change\n\n${commit === 'none' ? 'None.' : `The commit that counts: [${commit.slice(0, 12)}](${REPO_URL}/commit/${commit})`}`,
    `## Result\n\n${tableOf(['what', 'value'], Object.entries(results))}`,
    `## Needs code\n\n${code.length ? tableOf(['problem', 'skill', 'pull requests', 'newest proof'], code) : 'None.'}`,
  ].join('\n\n'));
  let seen = SEEN_MAX;
  while (Buffer.byteLength(page(seen)) > LIMITS.page - ID_ROOM) seen--; // one text always fits: every other part has a limit
  return page(seen);
}

/** The number of the next page. A page that is not on main yet is the one of this round or of the last one: no second page for it. */
function freeNumber(root, problem) {
  let n = 1;
  while (onMain(root, `${PAGES}/${problem}-${n}.md`) !== null) n++;
  if (existsSync(join(root, PAGES, `${problem}-${n}.md`))) throw new Refused(`${PAGES}/${problem}-${n}.md is not on main yet: merge its pull request first, or delete it`);
  return n;
}

/** The files that this branch or folder changes and that are not of the wiki. */
function otherFiles(root) {
  const base = git(root, 'merge-base', MAIN, 'HEAD').trim(), diff = (...args) => lines(git(root, 'diff', '--name-only', '--no-renames', '-z', ...args, '--'));
  const all = [...diff(base, 'HEAD'), ...diff('--cached', base), ...diff(base), ...lines(git(root, 'ls-files', '-o', '--exclude-standard', '-z', '--full-name', ':/'))];
  return [...new Set(all)].filter(p => !isWikiFile(p)).sort();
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
  const result = flags.stopped === undefined ? examined(root, round, resolve(cwd, flags.result)) : stopped(round, flags);
  if (findPrivate(result.reasons.join('\n')).length) throw new Refused('the reasons hold private text: write them again'); // before the page makes them short
  if (result.verdict === 'pass' && pr === 'none') throw new Refused('a passed round has a pull request: give --pr N');
  const others = result.verdict === 'pass' ? [] : otherFiles(root);
  if (others.length) throw new Refused(`the round did not pass, and this branch or folder still changes ${others.join(', ')}: its pull request has only the page`);
  const n = freeNumber(root, round.problem);
  const file = writeExperiment(root, `${round.problem}-${n}`, pageOf({ n, round, result, pr, tokens: tokensOf(root, round, { env, now }), needsCode, now }));
  rmSync(roundFile(root), { force: true });
  return { file, verdict: result.verdict, reasons: result.reasons, needsCode };
}

const COMMANDS = {
  next: { run: next },
  start: { run: start },
  candidate: { run: candidate, needs: ['commit'] },
  report: { run: report, takes: ['result', 'stopped', 'cost', 'pr'] },
};
export const main = (argv, options) => answer(argv, COMMANDS, options);
runWhenMain(import.meta.url, COMMANDS);
