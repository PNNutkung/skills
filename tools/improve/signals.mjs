#!/usr/bin/env node
// The problems that the retros found, one line each (ADR 0040).
//   add --run DIR --pr N      the findings of a retro run, after `retro.mjs log`; DIR/signals.json names skill, problem and fix of each,
//                             and the 2 lines of the session record between which the work was lost (ADR 0050)
//   ask --issue N --skill S --problem P --text T   a problem that Nut named
//   check [--base REF]        the CI check: the format, private text, and a line for each finding of a new row of the retro log
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { UsageError, git, gitTry, lines } from '../exam/git.mjs';
import { MAIN, commitOf } from '../exam/change.mjs';
import { TEXT_FOLDERS, skillsIn } from '../exam/places.mjs';
import { Refused } from '../exam/rounds.mjs';
import { parseApprovals } from '../../skills/retro/approvals.mjs';
import { answer, runWhenMain, textAt, wholeNumber } from './cli.mjs';
import { costOf, isShared, rangeOf } from './cost.mjs';
import { ASKED, LOG, NO_PROBLEM, NO_SKILL, REPO_URL, SIGNALS, keyOf, lineOf, lostRows, missingRows, parseLog, parseSignals } from './format.mjs';

export const CORRECTED = 'Nut corrected this';
const read = file => (existsSync(file) ? readFileSync(file, 'utf8') : '');
/** The id of a finding for a message; another text could be private. */
const nameOf = id => (/^(?:F|#)\d{1,6}$/.test(id) ? id : 'a finding whose id is not F<number>');
const said = errors => errors.map(e => `${SIGNALS}:${e.line}: ${e.why}`);

function readList(run, name) {
  const file = join(run, name);
  let list = null;
  try { list = JSON.parse(readFileSync(file, 'utf8')); } catch { /* refused below */ }
  if (!Array.isArray(list) || !list.every(x => x && typeof x === 'object')) throw new UsageError(`${name} of the retro run is not a JSON list of objects`);
  return list;
}

/** Writes the new lines at the end of the file, or refuses all of them. */
function append(root, found, { names = [] } = {}) {
  const file = join(root, SIGNALS), before = read(file), old = parseSignals(before);
  if (old.errors.length) throw new Refused(...said(old.errors));
  const there = new Map(old.signals.map(s => [keyOf(s), s])), added = found.filter(s => !there.has(keyOf(s)));
  const moved = found.filter(s => there.has(keyOf(s)) && (there.get(keyOf(s)).proof !== s.proof || there.get(keyOf(s)).date !== s.date));
  const twice = added.filter((s, i) => added.findIndex(o => keyOf(o) === keyOf(s)) < i);
  const known = new Set([NO_PROBLEM, ...old.signals.map(s => s.problem), ...names]), skills = new Set([...skillsIn(lines(git(root, 'ls-files', '-z', '--', ...TEXT_FOLDERS))), NO_SKILL]);
  const reasons = moved.map(s => `${nameOf(s.finding)}: ${SIGNALS} has it already ${s.asked ? 'from another day: a new ask needs a new issue' : 'with another day or pull request: one finding counts one time'}`);
  reasons.push(...twice.map(s => `${nameOf(s.finding)}: the retro run has this finding two times`), ...added.flatMap(s => [
    ...parseSignals(lineOf(s)).errors.map(e => `${nameOf(s.finding)}: ${e.why}`),
    ...(skills.has(s.skill) ? [] : [`${nameOf(s.finding)}: this repo has no skill with that name`]),
    ...(known.has(s.problem) ? [] : [`${nameOf(s.finding)}: the problem is not in ${SIGNALS}: use a name of the list, or add "new": true (known: ${[NO_PROBLEM, ...new Set(old.signals.map(s => s.problem))].sort().join(', ')})`]),
  ]));
  if (reasons.length) throw new Refused(...reasons);
  if (added.length) writeFileSync(file, `${before.replace(/(?<=[^\n])$/, '\n')}${added.map(lineOf).join('')}`);
  return { file: SIGNALS, added: added.length, total: old.signals.length + added.length };
}

/** Did Nut say on the retro page that this finding is their correction? The proposal has a fixed text, so the answer is for this question. */
function isCorrected(run, finding, id) {
  const proposals = readList(run, 'proposals.json'), p = proposals.find(x => x.id === id);
  return p?.finding === finding && String(p.text).startsWith(CORRECTED) && parseApprovals(read(join(run, 'answers.md')), proposals).get(id) === true;
}

/** The commit of main where the work began, or null: the text of the skills that it could have. commits: of collect.json;
 *  lastDay: of the row before with the same branch: a squash merge leaves its old commits on the branch, and they are no part of this work. */
function baseOf(root, commits, lastDay) {
  const known = (Array.isArray(commits) ? commits : []).filter(c => /^[a-f\d]{40}$/.test(c?.sha) && !Number.isNaN(Date.parse(c.time)));
  const isNew = c => new Date(c.time).toISOString().slice(0, 10) > lastDay, sorted = known.sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
  const first = sorted.find(isNew) ?? sorted[0], startOf = parent => gitTry(root, ['merge-base', `${first.sha}^${parent}`, MAIN]);
  const r = first ? [startOf(2), startOf(1)].find(x => x.ok) : null; // a work that starts with a merge of main has the text of that main
  return r ? r.out.trim() : null;
}

/** What each problem of the run cost; a saved one is not read again, but it still shares no line -> { costs: Map(finding, { minutes, tokens }), reasons } */
function readCosts(entries, cwd, saved) {
  const costs = new Map(), ranges = [], reasons = [];
  for (const { finding, problem, lost } of entries) {
    if (problem === NO_PROBLEM) continue;
    try {
      const range = rangeOf(lost, cwd);
      if (!range) continue;
      if (!saved.has(finding)) costs.set(finding, costOf(range));
      for (const r of ranges.filter(o => isShared(o, range))) reasons.push(`${nameOf(r.finding)} and ${nameOf(finding)} share lines of the session record, or one is an agent of the other: a lost minute counts one time`);
      ranges.push({ ...range, finding });
    } catch (e) { if (!saved.has(finding)) reasons.push(`${nameOf(finding)}: ${e.message}`); }
  }
  return { costs, reasons };
}

function add({ root, cwd, flags }) {
  const run = resolve(cwd, flags.run), pr = wholeNumber(flags.pr, 'pr'), findings = readList(run, 'findings.json'), entries = readList(run, 'signals.json');
  const collected = read(join(run, 'collect.json')), runId = createHash('sha256').update(collected).digest('hex').slice(0, 12);
  let work, commits;
  try { const data = JSON.parse(collected); work = data.work.label; commits = data.git?.commits; } catch { throw new UsageError(`${basename(run)} is not the folder of a retro run: it has no collect.json`); }
  const rows = parseLog(read(join(root, LOG))).filter(r => r.work === work), row = rows.at(-1);
  if (!row) throw new Refused(`${LOG} has no row for this work: run retro.mjs log first`);
  const saved = new Set(parseSignals(read(join(root, SIGNALS))).signals.filter(s => s.run === runId).map(s => s.finding)); // a second run of add changes no line
  const { costs, reasons } = readCosts(findings.map(f => entries.find(e => e.finding === f.id)).filter(Boolean), cwd, saved), names = [], base = baseOf(root, commits, rows.at(-2)?.date ?? '');
  const found = findings.map(({ id, title }) => {
    const e = entries.find(x => x?.finding === id);
    if (!e) { reasons.push(`${nameOf(id)}: signals.json has no entry for it`); return null; }
    if (e.new === true) names.push(e.problem);
    if (e.corrected && !isCorrected(run, id, e.corrected)) reasons.push(`${nameOf(id)}: answers.md has no yes to a proposal "${CORRECTED}" for it`);
    return { date: row.date, work, finding: id, skill: e.skill, problem: e.problem, fix: e.fix, text: e.text ?? title, proof: `${REPO_URL}/pull/${pr}`, run: runId, ...costs.get(id), ...(base && { base }), ...(e.corrected ? { corrected: true } : {}) };
  });
  if (reasons.length) throw new Refused(...reasons);
  const { file, added, total } = append(root, found, { names });
  return { file, added, measured: costs.size, total };
}

function ask({ root, now, flags }) {
  const issue = wholeNumber(flags.issue, 'issue');
  const signal = { date: now.toISOString().slice(0, 10), work: ASKED, finding: `#${issue}`, skill: flags.skill, problem: flags.problem, fix: 'text', text: flags.text, proof: `${REPO_URL}/issues/${issue}`, asked: true };
  return append(root, [signal], { names: [flags.problem] });
}

function check({ root, flags }) {
  const { signals, errors } = parseSignals(read(join(root, SIGNALS))), reasons = said(errors);
  if (flags.base !== undefined) {
    const base = git(root, 'merge-base', commitOf(root, flags.base), 'HEAD').trim(), at = path => textAt(root, base, path) ?? '', oldSignals = parseSignals(at(SIGNALS)).signals;
    const log = parseLog(read(join(root, LOG))), missing = missingRows({ oldLog: parseLog(at(LOG)), log, oldSignals, signals });
    reasons.push(...lostRows({ log, oldSignals, signals }).map(r => `${SIGNALS}: ${r.lost} lines of the row ${r.date} ${r.work} are gone or broken: a line may change, but it stays`));
    reasons.push(...missing.map(r => `${LOG}: the row ${r.date} ${r.work} has ${r.findings} findings and ${r.signals} lines in ${SIGNALS}: run tools/improve/signals.mjs add`));
  }
  if (reasons.length) throw new Refused(...reasons);
  return { signals: signals.length };
}

const COMMANDS = {
  add: { run: add, needs: ['run', 'pr'] },
  ask: { run: ask, needs: ['issue', 'skill', 'problem', 'text'] },
  check: { run: check, takes: ['base'] },
};
export const main = (argv, options) => answer(argv, COMMANDS, options);
runWhenMain(import.meta.url, COMMANDS);
