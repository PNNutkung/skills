// Does a merged fix help in real work? (ADR 0049) Pure: worked out from the retro log and the signals each time, so it is never old.
import { ASKED, rowKey } from './format.mjs';

export const WATCHING = 'watching', SOLVED = 'solved', CAME_BACK = 'came back';
export const WORKS_MIN = 5;
const GAPS = 3;

/** The finished works: one for each row of the log, with its signals. Rows with the same day and branch are told apart by the run of their signals. */
function worksOf(log, signals) {
  const found = Map.groupBy(signals.filter(s => s.work !== ASKED), rowKey);
  return [...Map.groupBy(log, rowKey)].flatMap(([key, rows]) => {
    const runs = [...Map.groupBy(found.get(key) ?? [], s => s.run).values()];
    return Array.from({ length: Math.max(rows.length, runs.length) }, (_, i) => ({ date: rows[0].date, signals: runs[i] ?? [] }));
  });
}

/** fixes: [{ problem, skill, pr, commit, day }], the merged ones; hasFix(base, commit): did the work that began at base have the fix? null: not known.
 *  -> [{ problem, skill, pr, state, quiet, needed, proof? }] */
export function fixStates({ fixes, log, signals, hasFix }) {
  const works = worksOf(log, signals);
  return fixes.map(({ problem, skill, pr, commit, day }) => {
    const isAfter = work => { const base = work.signals.find(s => s.base)?.base; return (base ? hasFix(base, commit) : null) ?? work.date > day; };
    const caseOf = work => work.signals.find(s => s.problem === problem), { before = [], after = [] } = Object.groupBy(works, w => (isAfter(w) ? 'after' : 'before'));
    const cases = before.filter(caseOf).length || 1, needed = Math.max(WORKS_MIN, Math.ceil((GAPS * before.length) / cases));
    const back = after.map(caseOf).find(Boolean), quiet = after.filter(w => !caseOf(w)).length;
    return { problem, skill, pr, state: back ? CAME_BACK : quiet >= needed ? SOLVED : WATCHING, quiet, needed, ...(back && { proof: back.proof }) };
  });
}
