// Which kind of turn comes next: a refresh of the exam cases, a cut of one skill, or a problem (ADR 0048). Pure: the same state always gives the same turn.
import { UsageError } from '../exam/git.mjs';
import { openSkills } from '../exam/refresh.mjs';
import { NO_PROBLEM } from './format.mjs';

export const CUT = 'cut';
const ROUNDS_BETWEEN = 2, PROBLEMS_MAX = 8;
export const RULES_MAX = 10;
const RULE_BYTES = 160; // the page of a round has a size limit
const UNTESTED = '## Rules with no case';

const compare = (a, b) => Number(a > b) - Number(a < b);
const newestFirst = list => list.toReversed().sort((a, b) => compare(b.date, a.date)); // of one day the last line is the newest

/** The largest size of a SKILL.md after a cut: at least 5% goes. */
export const cutMax = bytes => Math.floor((bytes * 95) / 100);

// ---- the rules that no case tests

export function readUntested(text) {
  const rules = text.split('\n').map(l => l.trim().replace(/^[-*+](?:\s+|$)/, '')).filter(Boolean);
  if (!rules.length) throw new UsageError('--untested: the file has no rule');
  if (rules.length > RULES_MAX) throw new UsageError(`--untested: ${rules.length} rules, the limit is ${RULES_MAX}`);
  const long = rules.findIndex(r => Buffer.byteLength(r) > RULE_BYTES);
  if (long >= 0) throw new UsageError(`--untested: rule ${long + 1} has ${Buffer.byteLength(rules[long])} bytes, the limit is ${RULE_BYTES}`);
  return rules;
}
/** n: the number of the round; the wiki wants a source on each line. */
export const untestedSection = (rules, n) => `${UNTESTED}\n\n${rules.length ? rules.map(r => `- ${r} (round ${n})`).join('\n') : 'None.'}`;
/** The rules in the body of a page. */
export function untestedOf(body) {
  const section = body.split(/^(?=## )/m).find(s => s.startsWith(`${UNTESTED}\n`)) ?? '';
  return section.split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).replace(/ \(round \d+\)$/, ''));
}

// ---- the turn

const isCut = page => page.turn === CUT;
const timeOf = page => page.at ?? page.date; // a page from before ADR 0048 has only a day

function refreshTurn({ skills, days, signals, pages, now }) {
  const month = now.toISOString().slice(0, 7), { left, open } = openSkills(skills.map(s => s.name), days, month);
  if (!left) return null;
  const real = Map.groupBy(signals.filter(s => s.problem !== NO_PROBLEM), s => s.skill), of = name => real.get(name) ?? [], last = name => days[name] ?? '';
  const due = open.sort((a, b) => compare(last(a), last(b)) || of(b).length - of(a).length || compare(a, b)).slice(0, left);
  const about = name => {
    const problems = [...Map.groupBy(newestFirst(of(name)), s => s.problem).values()].slice(0, PROBLEMS_MAX).map(([{ problem, text, proof }]) => ({ problem, text, proof }));
    const cut = pages.filter(p => isCut(p) && p.skill === name).sort((a, b) => compare(timeOf(a), timeOf(b))).at(-1);
    return { skill: name, last: days[name] ?? null, problems, untested: cut?.untested ?? [] };
  };
  return { kind: 'refresh', why: `${left} skills still need a new case in ${month}`, skills: due.map(about) };
}

function cutReason({ roomBytes, pages }) {
  if (roomBytes < 0) return `the text on main is ${-roomBytes} bytes over its cap`;
  const last = pages.filter(p => p.verdict !== 'stopped').sort((a, b) => compare(timeOf(a), timeOf(b))).slice(-ROUNDS_BETWEEN);
  return last.length === ROUNDS_BETWEEN && !last.some(isCut) ? `the last ${ROUNDS_BETWEEN} rounds with an exam were not cuts` : null;
}

function cutTurn(state) {
  const why = cutReason(state);
  if (!why) return null;
  const wasTried = name => { const mine = state.pages.filter(p => isCut(p) && p.skill === name); return mine.length > 0 && mine.some(p => p.text === state.hashOf(name)); };
  const found = [...state.skills].sort((a, b) => b.bytes - a.bytes || compare(a.name, b.name)).find(s => !wasTried(s.name));
  return found ? { kind: CUT, why, skill: found.name, bytes: found.bytes, bytesMax: cutMax(found.bytes) } : null;
}

/** skills: [{ name, bytes, cases }] of main, bytes of the SKILL.md, cases: its practice cases; days: of refresh.json; hashOf(name): the hash of its text of today;
 *  pages: the front matter of the experiment pages with `untested`; pick: of choose(). A skill with no case cannot have an exam, so no refresh or cut names it. */
export function turnOf({ skipRefresh, pick, ...all }) {
  const state = { ...all, skills: all.skills.filter(s => s.cases > 0) };
  const problem = pick && { kind: 'problem', why: 'the most frequent problem', skill: pick.skill, problem: pick.problem };
  return (skipRefresh ? null : refreshTurn(state)) ?? cutTurn(state) ?? problem;
}
