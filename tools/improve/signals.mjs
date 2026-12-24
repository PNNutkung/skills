#!/usr/bin/env node
// The problems that the retros found, one line each (ADR 0040).
//   add --run DIR --pr N      the findings of a retro run, after `retro.mjs log`; DIR/signals.json names skill, problem and fix of each
//   ask --issue N --skill S --problem P --text T   a problem that Nut named
//   check [--base REF]        the CI check: the format, private text, and a line for each finding of a new row of the retro log
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { UsageError, git, lines } from '../exam/git.mjs';
import { commitOf } from '../exam/change.mjs';
import { TEXT_FOLDERS, skillsIn } from '../exam/places.mjs';
import { Refused } from '../exam/rounds.mjs';
import { parseApprovals } from '../../skills/retro/approvals.mjs';
import { answer, runWhenMain, textAt, wholeNumber } from './cli.mjs';
import { ASKED, LOG, NO_PROBLEM, NO_SKILL, REPO_URL, SIGNALS, isSame, lineOf, missingRows, parseLog, parseSignals } from './format.mjs';

export const CORRECTED = 'Nut corrected this';
const read = file => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const said = errors => errors.map(e => `${SIGNALS}:${e.line}: ${e.why}`);

function readList(run, name) {
  const file = join(run, name);
  let list = null;
  try { list = JSON.parse(readFileSync(file, 'utf8')); } catch { /* refused below */ }
  if (!Array.isArray(list)) throw new UsageError(`${file} is not a JSON list`);
  return list;
}

/** Writes the new lines at the end of the file, or refuses all of them. */
function append(root, found, { names = [] } = {}) {
  const file = join(root, SIGNALS), before = read(file), old = parseSignals(before);
  if (old.errors.length) throw new Refused(...said(old.errors));
  const added = found.filter(s => !old.signals.some(o => isSame(o, s)));
  const known = new Set([NO_PROBLEM, ...old.signals.map(s => s.problem), ...names]), skills = new Set([...skillsIn(lines(git(root, 'ls-files', '-z', '--', ...TEXT_FOLDERS))), NO_SKILL]);
  const reasons = added.flatMap(s => [
    ...parseSignals(lineOf(s)).errors.map(e => `${s.finding}: ${e.why}`),
    ...(skills.has(s.skill) ? [] : [`${s.finding}: this repo has no skill with that name`]),
    ...(known.has(s.problem) ? [] : [`${s.finding}: the problem is not in ${SIGNALS}: use a name of the list, or add "new": true (known: ${[...known].sort().join(', ')})`]),
  ]);
  if (reasons.length) throw new Refused(...reasons);
  if (added.length) writeFileSync(file, `${before.replace(/(?<=[^\n])$/, '\n')}${added.map(lineOf).join('')}`);
  return { file: SIGNALS, added: added.length, total: old.signals.length + added.length };
}

/** Did Nut say on the retro page that this finding is their correction? The proposal has a fixed text, so the answer is for this question. */
function isCorrected(run, finding, id) {
  const proposals = readList(run, 'proposals.json'), p = proposals.find(x => x.id === id);
  return p?.finding === finding && String(p.text).startsWith(CORRECTED) && parseApprovals(read(join(run, 'answers.md')), proposals).get(id) === true;
}

function add({ root, cwd, flags }) {
  const run = resolve(cwd, flags.run), pr = wholeNumber(flags.pr, 'pr'), findings = readList(run, 'findings.json'), entries = readList(run, 'signals.json');
  let work;
  try { work = JSON.parse(read(join(run, 'collect.json'))).work.label; } catch { throw new UsageError(`${run} is not a retro run: it has no collect.json`); }
  const row = parseLog(read(join(root, LOG))).findLast(r => r.work === work);
  if (!row) throw new Refused(`${LOG} has no row for this work: run retro.mjs log first`);
  const reasons = [], names = [];
  const found = findings.map(({ id, title }) => {
    const e = entries.find(x => x?.finding === id);
    if (!e) { reasons.push(`${id}: signals.json has no entry for it`); return null; }
    if (e.new === true) names.push(e.problem);
    if (e.corrected && !isCorrected(run, id, e.corrected)) reasons.push(`${id}: answers.md has no yes to a proposal "${CORRECTED}" for it`);
    return { date: row.date, work, finding: id, skill: e.skill, problem: e.problem, fix: e.fix, text: e.text ?? title, proof: `${REPO_URL}/pull/${pr}`, ...(e.corrected ? { corrected: true } : {}) };
  });
  if (reasons.length) throw new Refused(...reasons);
  return append(root, found, { names });
}

function ask({ root, now, flags }) {
  const issue = wholeNumber(flags.issue, 'issue');
  const signal = { date: now.toISOString().slice(0, 10), work: ASKED, finding: `#${issue}`, skill: flags.skill, problem: flags.problem, fix: 'text', text: flags.text, proof: `${REPO_URL}/issues/${issue}`, asked: true };
  return append(root, [signal], { names: [flags.problem] });
}

function check({ root, flags }) {
  const { signals, errors } = parseSignals(read(join(root, SIGNALS))), reasons = said(errors);
  if (flags.base !== undefined) {
    const base = commitOf(root, flags.base), at = path => textAt(root, base, path) ?? '';
    const missing = missingRows({ oldLog: parseLog(at(LOG)), log: parseLog(read(join(root, LOG))), oldSignals: parseSignals(at(SIGNALS)).signals, signals });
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
