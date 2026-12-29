// Which problem the proposer works on next (ADR 0040, ADR 0050). Pure: the same signals, pages and fixes always give the same choice.
import { CAME_BACK, SOLVED } from './fixes.mjs';
import { NO_PROBLEM, NO_SKILL } from './format.mjs';

const PULLS_MIN = 2, MEASURED_MIN = 5, FAILS_MAX = 2;
const compare = (a, b) => Number(a > b) - Number(a < b);
const newest = list => list.reduce((a, b) => (b.date >= a.date ? b : a)); // the last line of the same day wins
const timeOf = page => String(page.at ?? page.date); // a page from before ADR 0048 has only a day
const sum = list => list.reduce((a, b) => a + b, 0);

// ---- the cost

/** The cases of a problem, one for each pull request; an issue where Nut named it is no case -> [{ minutes, tokens } or null when it was not measured] */
const costsOf = signals => [...Map.groupBy(signals.filter(s => !s.asked), s => s.proof).values()].map(list => {
  const measured = list.filter(s => s.minutes !== undefined);
  return measured.length ? { minutes: sum(measured.map(s => s.minutes)), tokens: sum(measured.map(s => s.tokens)) } : null;
});

function median(list) {
  const sorted = list.toSorted((a, b) => a - b), half = sorted.length / 2;
  return (sorted[Math.ceil(half) - 1] + sorted[Math.floor(half)]) / 2;
}

/** groups: [[name, signals]] -> { isEnough, costOf(name) }: a case with no cost gets the middle one of the measured cases; undefined when there is none. */
function costTable(groups) {
  const costs = new Map(groups.map(([name, list]) => [name, costsOf(list)])), measured = [...costs.values()].flat().filter(Boolean);
  if (!measured.length) return { isEnough: false, costOf: () => undefined };
  const middle = { minutes: median(measured.map(c => c.minutes)), tokens: median(measured.map(c => c.tokens)) };
  const total = (list, key) => sum(list.map(c => (c ?? middle)[key]));
  return {
    isEnough: measured.length >= MEASURED_MIN,
    costOf(name) { const list = costs.get(name); return { minutes: Math.round(total(list, 'minutes')), tokens: Math.round(total(list, 'tokens')), notMeasured: list.filter(c => !c).length }; },
  };
}

// ---- the problems

/** The signals that came after the last try: a pull request or issue that was no proof up to its day, so an older line is never one. */
function freshOf(signals, pages) {
  if (!pages.length) return signals;
  const last = pages.map(p => String(p.date)).sort().at(-1), old = new Set([...pages.map(p => String(p.pr)), ...signals.filter(s => s.date <= last).map(s => s.proof)]);
  return signals.filter(s => !old.has(s.proof));
}

/** Why a problem with merged fixes waits, or null: only one that came back gets a new round. */
function fixReason({ state, quiet, needed }) {
  if (state === CAME_BACK) return null;
  return state === SOLVED ? `solved: ${quiet} quiet works after the merged fix` : `watching the merged fix: ${quiet} of ${needed} quiet works`;
}

function problemOf(name, signals, { pages, fixes, cost }) {
  const { fix, date, ...line } = newest(signals), proofs = [...new Set(signals.map(s => s.proof))];
  const isNamed = signals.some(s => s.corrected || s.asked), fresh = freshOf(signals, pages), isAsked = fresh.some(s => s.asked), last = fixes.at(-1);
  const isKnown = proofs.length >= PULLS_MIN || isNamed, isBack = last?.state === CAME_BACK && last.pr === pages.toSorted((a, b) => compare(timeOf(a), timeOf(b))).at(-1)?.pr;
  const tried = !isKnown ? 'seen in one pull request' : !fresh.length && !isBack ? 'tried, and no new proof since' : null;
  const why = isAsked || !last ? tried : fixReason(last) ?? tried, fails = fixes.filter(f => f.state === CAME_BACK).length;
  const skill = last?.state === CAME_BACK && !isAsked ? last.skill : line.skill; // the new text takes the place of the rule that did not help
  const failed = last?.state === CAME_BACK && fails >= FAILS_MAX && !isAsked ? `${fails} merged fixes came back: Nut decides what comes next` : null;
  return { problem: name, skill, fix, times: proofs.length, date, seen: signals.map(({ text, proof }) => ({ text, proof })), ...(cost && { cost }), why, failed, isAsked };
}

const short = ({ problem, skill, times, seen, cost, why }) => ({ problem, skill, times, proof: seen.at(-1).proof, ...(cost && { cost }), ...(why ? { why } : {}) });

/** pages: the front matter of the experiment pages, `case` is the name of the problem; fixes: of fixStates(), the oldest first.
 *  -> { pick, needsCode, waiting, rankBy }: pick is null when no problem counts. */
export function choose({ signals, pages = [], fixes = [] }) {
  const groups = [...Map.groupBy(signals.filter(s => s.problem !== NO_PROBLEM), s => s.problem)], { isEnough, costOf } = costTable(groups);
  const found = groups.map(([name, list]) => problemOf(name, list, { pages: pages.filter(p => p.case === name), fixes: fixes.filter(f => f.problem === name), cost: costOf(name) }));
  const share = key => { const all = sum(found.map(p => p.cost[key])); return p => (all ? p.cost[key] / all : 0); };
  const [minutes, tokens] = isEnough ? [share('minutes'), share('tokens')] : [() => 0, () => 0], score = p => minutes(p) + tokens(p);
  /** What the user named and no round tried yet comes first, then the cost when enough cases are measured, then the most frequent. */
  const order = (a, b) => Number(b.isAsked) - Number(a.isAsked) || score(b) - score(a) || b.times - a.times || compare(b.date, a.date) || compare(a.problem, b.problem);
  const all = found.sort(order), isCode = p => p.fix === 'code' || p.skill === NO_SKILL || p.failed !== null, text = all.filter(p => !isCode(p));
  const { why, failed, isAsked, ...pick } = text.find(p => p.why === null) ?? {};
  return { pick: why === null ? pick : null, needsCode: all.filter(isCode).map(p => short({ ...p, why: p.failed })), waiting: text.filter(p => p.why).map(short), rankBy: isEnough ? 'cost' : 'count' };
}
