#!/usr/bin/env node
// A round of the proposer (ADR 0040): one problem, one SKILL.md, at most 3 candidates, one page in the wiki. It never calls a model and never merges.
//   next [--skip refresh]                     { pick, needsCode, waiting, turn }: reads only origin/main, so a round cannot make its own proof
//                                             turn (ADR 0048): a refresh of the exam cases, a cut of one skill, or the problem of pick
//                                             fixes (ADR 0050): is each merged fix watched, solved, or did its problem come back in real work
//   start [--skip refresh]                    opens the round for that turn; for a problem, main must have a practice case that the skill fails.
//                                             After a fix that came back, `replace` holds the lines that the new text must replace
//   candidate --commit SHA [--cut-case S/C]   before each exam: the tokens, the number of candidates, the limits of the gate, and in a cut round its size and case
//   report --result FILE [--pr N]             the page of the round; FILE is what gate.mjs printed, or the result that it posted
//   report --stopped "<reason>" [--cost USD]  the page of a round that ends with no exam result; with no open round, of the problem that next picks,
//                                             so a problem that no case can show does not stay the first one for ever. When next names a cut: the page of that cut
//     --untested FILE                         for a cut round: the rules that no case tests, one a line
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { MAIN, capNow, fetchMain, findCommit, hashAt, isCaseNewer, practiceNames, readChange, textBytes } from '../exam/change.mjs';
import { UsageError, git, lines } from '../exam/git.mjs';
import { PROPOSER_FOLDER, folderOf, isWikiFile, skillAt } from '../exam/places.mjs';
import { parseDays } from '../exam/refresh.mjs';
import { Refused } from '../exam/rounds.mjs';
import { parseSettings } from '../exam/settings.mjs';
import { judge, limitReasons, pickResult, renderComment } from '../exam/verdict.mjs';
import { LIMITS, parsePage, writePage } from '../../skills/wiki/format.mjs';
import { findPrivate } from '../../skills/wiki/private.mjs';
import { main as wiki } from '../../skills/wiki/wiki.mjs';
import { choose } from './choose.mjs';
import { answer, onMain, runWhenMain, textAt, wholeNumber } from './cli.mjs';
import { CAME_BACK, fixStates } from './fixes.mjs';
import { LOG, REPO_URL, SIGNALS, parseLog, parseSignals } from './format.mjs';
import { tokensSince } from './tokens.mjs';
import { CUT, cutMax, readUntested, turnOf, untestedOf, untestedSection } from './turn.mjs';

export const TOKENS_MAX = 10_000_000;
const PAGES = 'docs/wiki/experiments', SETTINGS = 'tools/exam/settings.json', BASELINE = 'tools/exam/baseline.json', REFRESH = 'tools/exam/refresh.json';
const NOT_MEASURED = 'not measured';
const SEEN_MAX = 5, CODE_MAX = 10, REASON_MAX = 400; // the page has a size limit
const ID_ROOM = 200; // bytes: the wiki adds the id

// ---- the open round: a file in the git folder, so it is never a part of a change

const roundFile = root => resolve(root, git(root, 'rev-parse', '--git-common-dir').trim(), 'improve-round.json');

const isText = v => typeof v === 'string' && v !== '';
const isRound = r => Boolean(r) && [r.problem, r.skill, r.startedAt].every(isText) && !Number.isNaN(Date.parse(r.startedAt)) && [r.seen, r.candidates].every(Array.isArray)
  && r.seen.every(s => isText(s?.text) && isText(s.proof)) && r.candidates.every(isText) && (r.turn === undefined || (r.turn === CUT && isText(r.text)));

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
    const { data, body } = parsePage(onMain(root, path));
    if (!isText(data.case) || Number.isNaN(Date.parse(data.date))) throw new Refused(`${path} on main has no case or no date in its front matter: repair it first`);
    return { ...data, path, untested: untestedOf(body) };
  });
}

/** Each skill of main: the bytes of its SKILL.md and the number of its practice cases. */
function skillsOnMain(root) {
  const files = lines(git(root, 'ls-tree', '-r', '-l', '-z', MAIN, '--', 'skills', PROPOSER_FOLDER, 'evals')).map(l => /^\S+ blob \S+ +(\d+)\t([\s\S]+)$/.exec(l)).filter(Boolean);
  const casesOf = name => files.filter(([, , path]) => path.startsWith(`evals/${name}/`) && path.split('/').length === 4 && path.endsWith('/prompt.md')).length;
  return files.map(([, bytes, path]) => ({ name: skillAt(path), bytes: Number(bytes) })).filter(s => s.name).map(s => ({ ...s, cases: casesOf(s.name) }));
}

function daysOnMain(root) {
  try { return parseDays(onMain(root, REFRESH)); } catch { throw new Refused(`${REFRESH} on main is broken: repair it first`); }
}

const skillFile = skill => `${folderOf(skill)}/SKILL.md`;
/** The git id of a SKILL.md: a cut is about this file only, so an edit of a linked rule does not count as a new text. */
const textId = (root, commit, skill) => git(root, 'rev-parse', `${commit}:${skillFile(skill)}`).trim();

/** The commit that brought a page to main, the first time. */
const mergeOf = (root, path) => git(root, 'log', '--first-parent', '-m', '--no-renames', '--diff-filter=A', '--format=%H', MAIN, '--', path).trim().split('\n').at(-1);
const dayOf = (root, commit) => new Date(git(root, 'show', '-s', '--format=%cI', commit).trim()).toISOString().slice(0, 10);

/** The rounds that solved a problem in the exam and are on main, the oldest first: [{ problem, skill, pr, commit, day }]. */
const fixesOnMain = (root, pages) => pages.filter(p => p.verdict === 'pass' && p.turn !== CUT)
  .map(p => { const commit = mergeOf(root, p.path); return { problem: p.case, skill: p.skill, pr: p.pr, commit, day: dayOf(root, commit), order: Number(git(root, 'rev-list', '--count', commit)) }; })
  .sort((a, b) => a.order - b.order).map(({ order, ...fix }) => fix);

/** -> hasFix(base, commit): is the fix in the history of the commit of main where a work began? null when main does not know that commit. */
function historyOf(root) {
  const list = range => new Set(git(root, 'rev-list', ...range).split('\n').filter(Boolean)), all = list([MAIN]), later = new Map();
  return (base, commit) => {
    if (!all.has(base)) return null;
    if (!later.has(commit)) later.set(commit, list(['--ancestry-path', `${commit}..${MAIN}`]).add(commit));
    return later.get(commit).has(base);
  };
}

/** A shallow clone hides when a fix came to main: its oldest commit seems to add every file. */
function fetchAll(root) {
  fetchMain(root);
  if (git(root, 'rev-parse', '--is-shallow-repository').trim() === 'true') git(root, 'fetch', '--quiet', '--unshallow', 'origin', `+refs/heads/main:${MAIN}`);
}

/** Main of today: what choose() says of the problems, and turn(): the kind of turn that comes next. */
function readMain(root, { now, flags }) {
  if (![undefined, 'refresh'].includes(flags.skip)) throw new UsageError('--skip takes only the value refresh');
  fetchAll(root);
  const { signals, errors } = parseSignals(onMain(root, SIGNALS) ?? '');
  if (errors.length) throw new Refused(...errors.map(e => `${SIGNALS}:${e.line} on main: ${e.why}`));
  const pages = pagesOnMain(root), merged = fixesOnMain(root, pages), log = parseLog(onMain(root, LOG) ?? '');
  const fixes = fixStates({ fixes: merged, log, signals, hasFix: historyOf(root) }), choice = { ...choose({ signals, pages, fixes }), fixes };
  const turn = () => turnOf({ pick: choice.pick, pages, signals, now, days: daysOnMain(root), skills: skillsOnMain(root), hashOf: name => textId(root, MAIN, name),
    roomBytes: capOf(root, settingsOf(root)) - textBytes(root, MAIN), skipRefresh: flags.skip !== undefined });
  return { choice, turn, merged };
}

const settingsOf = root => parseSettings(onMain(root, SETTINGS) ?? '', SETTINGS);
/** The cap of the gate: each merged loop change that made the text smaller lowers it. The gate finds them on GitHub; here the page of a passed round names the commit. */
function capOf(root, settings) {
  const merged = pagesOnMain(root).filter(p => p.verdict === 'pass').map(p => mergeOf(root, p.path));
  return capNow(root, settings, merged);
}

// ---- commands

function next({ root, now, flags }) {
  const round = openRound(root), { choice, turn } = readMain(root, { now, flags });
  return { ...choice, turn: turn(), ...(round && { round }) };
}

function baselineOf(root) {
  try { return JSON.parse(onMain(root, BASELINE)) ?? {}; } catch { throw new UsageError(`${BASELINE} on main is not JSON`); }
}

const isOldRow = (root, skill, row) => row.hash !== hashAt(root, MAIN, skill);
const oldRow = skill => `the baseline has the score of an older text of ${skill}: an exam session renews its row first`;

/** Why the scores of main cannot show what a cut changes, or null. */
function cutReason(root, skill) {
  const row = baselineOf(root).skills?.[skill];
  if (!row) return `the baseline has no row of ${skill}: an exam session writes it first`;
  if (isOldRow(root, skill, row)) return oldRow(skill);
  return isCaseNewer(root, skill) ? `the cases of ${skill} changed after its baseline row: an exam session renews the row first` : null;
}

/** Why main has no proof that the skill fails the problem, or null. */
function caseReason(root, { skill, problem }) {
  const path = `evals/${skill}/${problem}`, todo = `an exam session writes the practice case ${path}/ and renews the baseline row of ${skill}, in a pull request that Nut merges`;
  if (!practiceNames(root, skill).includes(problem)) return `main has no practice case ${path}/: ${todo}`;
  const row = baselineOf(root).skills?.[skill], score = row?.practice?.cases?.[problem];
  if (row && isOldRow(root, skill, row)) return oldRow(skill);
  if (!(score >= 0) || !Number.isFinite(score) || isCaseNewer(root, skill)) return `the baseline does not know the case ${path}/ of today: ${todo}`;
  return score < 1 ? null : `${skill} passes ${path}/ on main: either ${todo}, with a case that shows the problem, or report --stopped puts the problem aside`;
}

const newRound = ({ problem, skill, seen, cost }, now) => ({ problem, skill, seen, ...(cost && { lost: { ...cost, times: new Set(seen.map(s => s.proof).filter(p => p.includes('/pull/'))).size } }), startedAt: now.toISOString(), candidates: [] });

/** The rules of a text, one a line: { plain words: the line }. A heading or a code fence is no rule; case, signs and list marks do not make a new one. */
const rulesOf = text => new Map(text.split('\n').map(l => l.trim()).filter(l => /\p{L}/u.test(l) && !/^(#|```|~~~)/.test(l)).map(l => [l.replace(/^\d+[.)]\s/, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), l]));
/** The lines that the last fix of the problem added to this skill and that main still has: a fix that came back is replaced, not made longer. */
function replaceOf(root, { problem, skill }, { fixes }, merged) {
  const at = fixes.findLastIndex(f => f.problem === problem);
  if (fixes[at]?.state !== CAME_BACK || fixes[at].skill !== skill) return null;
  const { commit, pr } = merged[at], file = skillFile(skill), rules = name => rulesOf(textAt(root, name, file));
  const edit = git(root, 'log', '-1', '--first-parent', '-m', '--format=%H', commit, '--', file).trim(); // a rebase merge can end with the commit of the page
  if (textAt(root, `${edit}^`, file) === null) return null; // a whole new skill is no rule to replace
  const old = rules(`${edit}^`), now = rules(MAIN), added = [...rules(edit)].filter(([words]) => !old.has(words) && now.has(words)).map(([, line]) => line);
  return added.length ? { pr, lines: added } : null;
}
/** Why a commit is one more rule and not a new one, or null. A simple check: the same rule in other words passes. */
function replaceReason(root, { replace, skill }, commit) {
  if (!replace) return null;
  const now = rulesOf(textAt(root, commit, skillFile(skill)) ?? ''), left = replace.lines.filter(l => [...rulesOf(l).keys()].some(words => now.has(words)));
  return left.length ? `the text still has ${left.length} line${left.length > 1 ? 's' : ''} of the fix that came back (${replace.pr}): replace it, do not add one more rule: "${shorten(left[0])}"` : null;
}
/** The round of a cut turn; text: what main has now, so a cut of the same text does not come again. */
const cutRound = (root, { why, skill }, now) => ({ ...newRound({ problem: `cut-${skill}`, skill, seen: [{ text: why, proof: `${REPO_URL}/commit/${git(root, 'rev-parse', MAIN).trim()}` }] }, now), turn: CUT, text: textId(root, MAIN, skill) });

function startCut(root, turn, now) {
  const { skill, bytesMax } = turn;
  const reason = cutReason(root, skill);
  if (reason) throw new Refused(reason);
  const edit = skillFile(skill), round = cutRound(root, turn, now);
  saveRound(root, round);
  return { round, edit, bytesMax, cases: practiceNames(root, skill).map(name => `${skill}/${name}`) };
}

function start({ root, now, flags }) {
  const open = openRound(root);
  if (open) throw new Refused(`the round for ${open.problem} is open: go on with candidate, or end it with report`);
  const { choice, turn: readTurn, merged } = readMain(root, { now, flags }), { pick } = choice, turn = readTurn();
  if (!turn) throw new Refused('no problem counts: there is nothing to do');
  if (turn.kind === 'refresh') throw new Refused('a refresh is due: the exam session does it (tools/improve/weekly.md); when Nut says no to it, give --skip refresh');
  if (turn.kind === CUT) return startCut(root, turn, now);
  const reason = caseReason(root, pick);
  if (reason) throw new Refused(reason);
  const replace = replaceOf(root, pick, choice, merged), round = { ...newRound(pick, now), ...(replace && { replace }) }, { problem, skill } = round;
  saveRound(root, round);
  return { round, edit: skillFile(skill), case: `evals/${skill}/${problem}`, ...(replace && { replace }) };
}

const tokensOf = (root, round, { env, now }) => tokensSince({ root, env, from: round.startedAt, now });

function tokenReason(tokens) {
  if (tokens === null) return 'the tokens of this round cannot be counted: no transcript of a session in this folder can be read';
  return tokens > TOKENS_MAX ? `${tokens} tokens, the limit is ${TOKENS_MAX}: end the round with report --stopped` : null;
}

const sizeAt = (root, commit, skill) => Number(git(root, 'cat-file', '-s', `${commit}:${skillFile(skill)}`));

/** What a commit of a cut round lacks: its size, and a case that tests the cut text. */
function cutReasons(root, { skill }, commit, { cutCase, isCutCaseOnMain }) {
  const bytes = sizeAt(root, commit, skill), max = cutMax(sizeAt(root, MAIN, skill));
  return [
    bytes > max ? `${skillFile(skill)} would have ${bytes} bytes, a cut of ${skill} leaves at most ${max}` : null,
    !cutCase ? 'a cut must name the practice case that tests the cut text: give --cut-case <skill>/<case>'
      : !cutCase.startsWith(`${skill}/`) ? `${cutCase} is not a practice case of ${skill}`
        : !isCutCaseOnMain ? `${cutCase} is not a practice case on main` : null,
  ];
}

function candidate({ root, env, now, flags }) {
  const round = needRound(root), cutCase = flags['cut-case'] ?? null;
  if (cutCase && round.turn !== CUT) throw new UsageError('--cut-case is only for a cut round: the exam session gives it to gate.mjs');
  fetchMain(root);
  const commit = findCommit(root, flags.commit), settings = settingsOf(root), change = readChange(root, commit, { cutCase }), tokens = tokensOf(root, round, { env, now });
  const candidates = [...new Set([...round.candidates, commit])];
  const reasons = [
    tokenReason(tokens),
    ...limitReasons({ ...change, candidates: candidates.length }, settings.loop, capOf(root, settings)), // the gate knows the cost
    change.skill && change.skill !== round.skill ? `the round is for ${round.skill}, this commit changes ${change.skill}` : null,
    change.stale,
    replaceReason(root, round, commit),
    ...(round.turn === CUT && change.skill === round.skill ? cutReasons(root, round, commit, change) : []),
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

/** What the problem cost before the round. */
function lostText(lost) {
  if (!lost || lost.notMeasured === lost.times) return NOT_MEASURED;
  return `${lost.minutes} minutes, ${lost.tokens} weighted tokens${lost.notMeasured ? ` (${lost.notMeasured} of ${lost.times} cases not measured)` : ''}`;
}

function pageOf({ n, round, result, pr, tokens, needsCode, now, untested, text }) {
  const { verdict, kind, reasons, commit, practice, hidden, costUsd } = result, more = needsCode.length - CODE_MAX;
  const data = { type: 'experiment', date: now.toISOString().slice(0, 10), at: now.toISOString(), ...(round.turn === CUT && { turn: CUT, text }), skill: round.skill, kind, case: round.problem, commit, pr, verdict, reasons: shorten(reasons.join('; ')) || 'none', practice, hidden, costUsd };
  const results = { try: `round ${n} for ${round.problem}`, ...(round.turn !== CUT && { 'lost before the round': lostText(round.lost) }), verdict, change: kind, candidates: round.candidates.length, practice, 'hidden (total)': hidden, 'exam cost': `$${costUsd}`, 'tokens of the proposer': tokens ?? 'unknown' };
  const code = [...needsCode.slice(0, CODE_MAX).map(p => [p.problem, p.skill, p.times, `[proof](${p.proof})`]), ...(more > 0 ? [[`${more} more`, '', '', '`improve.mjs next` lists them']] : [])];
  const page = seen => writePage(data, [
    `## Problem\n\n${round.seen.slice(-seen).map(s => `- ${s.text} ([proof](${s.proof}))`).join('\n')}`,
    `## Change\n\n${commit === 'none' ? 'None.' : `The commit that counts: [${commit.slice(0, 12)}](${REPO_URL}/commit/${commit})`}`,
    `## Result\n\n${tableOf(['what', 'value'], Object.entries(results))}`,
    ...(round.turn === CUT ? [untestedSection(untested, n)] : []),
    `## Needs code\n\n${code.length ? tableOf(['problem', 'skill', 'pull requests', 'newest proof'], code) : 'None.'}`,
  ].join('\n\n'));
  let seen = SEEN_MAX;
  while (Buffer.byteLength(page(seen)) > LIMITS.page - ID_ROOM && seen) seen--; // one text fits with normal words; at 0 all are back, and the wiki refuses the page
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

function untestedIn(file) {
  let text = null;
  try { text = readFileSync(file, 'utf8'); } catch { throw new UsageError('--untested: the file cannot be read'); }
  if (findPrivate(text).length) throw new Refused('the rules with no case hold private text: write them again');
  return readUntested(text);
}

/** The round that report --stopped ends when none is open: the turn that next names, so the same turn does not come back each week. */
function asideOf(root, turn, pick, now) {
  if (turn?.kind === 'refresh') throw new Refused('a refresh is due and has no page: when Nut says no to it, give --skip refresh');
  return turn?.kind === CUT ? cutRound(root, turn, now) : pick && newRound(pick, now);
}

function report({ root, cwd, env, now, flags }) {
  if ((flags.result === undefined) === (flags.stopped === undefined)) throw new UsageError('report: give --result FILE or --stopped "<reason>"');
  const { choice: { pick, needsCode }, turn } = readMain(root, { now, flags }), open = openRound(root);
  const aside = open || flags.stopped === undefined ? null : asideOf(root, turn(), pick, now);
  const round = open ?? aside ?? needRound(root), isCut = round.turn === CUT;
  if (flags.untested !== undefined && !isCut) throw new UsageError('--untested is only for a cut round');
  const untested = flags.untested === undefined ? [] : untestedIn(resolve(cwd, flags.untested));
  const pr = flags.pr === undefined ? 'none' : `${REPO_URL}/pull/${wholeNumber(flags.pr, 'pr')}`;
  const result = flags.stopped === undefined ? examined(root, round, resolve(cwd, flags.result)) : stopped(round, flags);
  if (findPrivate(result.reasons.join('\n')).length) throw new Refused('the reasons hold private text: write them again'); // before the page makes them short
  if (result.verdict === 'pass' && pr === 'none') throw new Refused('a passed round has a pull request: give --pr N');
  const others = result.verdict === 'pass' ? [] : otherFiles(root);
  if (others.length) throw new Refused(`the round did not pass, and this branch or folder still changes ${others.join(', ')}: its pull request has only the page`);
  const n = freeNumber(root, round.problem);
  const text = result.verdict === 'pass' ? textId(root, result.commit, round.skill) : round.text;
  const file = writeExperiment(root, `${round.problem}-${n}`, pageOf({ n, round, result, pr, untested, text, tokens: tokensOf(root, round, { env, now }), needsCode, now }));
  rmSync(roundFile(root), { force: true });
  return { file, verdict: result.verdict, reasons: result.reasons, needsCode };
}

const COMMANDS = {
  next: { run: next, takes: ['skip'] },
  start: { run: start, takes: ['skip'] },
  candidate: { run: candidate, needs: ['commit'], takes: ['cut-case'] },
  report: { run: report, takes: ['result', 'stopped', 'cost', 'pr', 'untested', 'skip'] },
};
export const main = (argv, options) => answer(argv, COMMANDS, options);
runWhenMain(import.meta.url, COMMANDS);
