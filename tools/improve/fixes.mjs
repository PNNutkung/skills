// Does a merged fix help in real work? (ADR 0050) Pure: worked out from the retro log and the signals each time, so it is never old.
import { ASKED, rowKey } from './format.mjs';

export const WATCHING = 'watching', SOLVED = 'solved', CAME_BACK = 'came back';
export const WORKS_MIN = 5;
const GAPS = 3;

/** The finished works: one for each row of the log, with its signals. Rows with the same day and branch are told apart by the run of their signals; a row with more runs is still one work. */
function worksOf(log, signals) {
  const found = Map.groupBy(signals.filter(s => s.work !== ASKED), rowKey);
  return [...Map.groupBy(log, rowKey)].flatMap(([key, rows]) => {
    const runs = [...Map.groupBy(found.get(key) ?? [], s => s.run).values()];
    return rows.map((_, i) => ({ date: rows[0].date, signals: runs.slice(i, i + 1 < rows.length ? i + 1 : undefined).flat() }));
  });
}

/** fixes: [{ problem, skill, pr, commit, day }], the merged ones, the oldest first; the next fix of a problem ends the watch of the one before, so a case counts for one fix only; hasFix(base, commit): did the work that began at base have the fix? null: not known.
 *  -> [{ problem, skill, pr, state, quiet, needed, proof? }] */
export function fixStates({ fixes, log, signals, hasFix }) {
  const works = worksOf(log, signals);
  const isAfter = (work, { commit, day }) => { const base = work.signals.find(s => s.base)?.base; return (base ? hasFix(base, commit) : null) ?? work.date > day; };
  return fixes.map((fix, at) => {
    const { problem, skill, pr } = fix, next = fixes.slice(at + 1).find(f => f.problem === problem);
    const caseOf = work => work.signals.find(s => s.problem === problem), { before = [], after = [] } = Object.groupBy(works, w => (!isAfter(w, fix) ? 'before' : next && isAfter(w, next) ? 'later' : 'after'));
    const cases = before.filter(caseOf).length || 1, needed = Math.max(WORKS_MIN, Math.ceil((GAPS * before.length) / cases));
    const back = after.map(caseOf).find(Boolean), quiet = after.filter(w => !caseOf(w)).length;
    return { problem, skill, pr, state: back ? CAME_BACK : quiet >= needed ? SOLVED : WATCHING, quiet, needed, ...(back && { proof: back.proof }) };
  });
}
