// Which problem the proposer works on next (ADR 0040). Pure: the same signals and pages always give the same choice.
import { NO_PROBLEM, NO_SKILL } from './format.mjs';

const PULLS_MIN = 2;
const compare = (a, b) => (a < b ? -1 : Number(a > b));
const newest = list => list.reduce((a, b) => (b.date >= a.date ? b : a)); // the last line of the same day wins

/** The signals that came after the last try: a later day, and a pull request or issue that was no proof before it. */
function freshOf(signals, pages) {
  if (!pages.length) return signals;
  const last = pages.map(p => String(p.date)).sort().at(-1), old = new Set([...pages.map(p => String(p.pr)), ...signals.filter(s => s.date <= last).map(s => s.proof)]);
  return signals.filter(s => s.date > last && !old.has(s.proof));
}

function problemOf(name, signals, pages) {
  const { skill, fix, date } = newest(signals), proofs = [...new Set(signals.map(s => s.proof))];
  const isTried = pages.length > 0, isNamed = signals.some(s => s.corrected || s.asked);
  const isKnown = proofs.length >= PULLS_MIN || isNamed;
  const why = !isKnown ? 'seen in one pull request' : isTried && !freshOf(signals, pages).length ? 'tried, and no new proof since' : null;
  return { problem: name, skill, fix, times: proofs.length, date, seen: signals.map(({ text, proof }) => ({ text, proof })), why };
}

const order = (a, b) => b.times - a.times || compare(b.date, a.date) || compare(a.problem, b.problem);
const short = ({ problem, skill, times, seen, why }) => ({ problem, skill, times, proof: seen.at(-1).proof, ...(why ? { why } : {}) });

/** pages: the front matter of the experiment pages, `case` is the name of the problem.
 *  -> { pick, needsCode, waiting }: pick is null when no problem counts. */
export function choose({ signals, pages = [] }) {
  const groups = Map.groupBy(signals.filter(s => s.problem !== NO_PROBLEM), s => s.problem);
  const all = [...groups].map(([name, list]) => problemOf(name, list, pages.filter(p => p.case === name))).sort(order);
  const needsCode = all.filter(p => p.fix === 'code' || p.skill === NO_SKILL), text = all.filter(p => !needsCode.includes(p));
  const { why, ...pick } = text.find(p => p.why === null) ?? {};
  return { pick: why === null ? pick : null, needsCode: needsCode.map(p => short({ ...p, why: null })), waiting: text.filter(p => p.why).map(short) };
}
