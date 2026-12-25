// Pure code of the check with no skill (ADR 0045): a case that also passes without its skill measures nothing.
// A result is { hash, model, runs, passed }. It is true while the files of the case and the model of the exam are the same.
export const BARE_VERSION = 1;
export const EMPTY_PLUGIN = { name: 'bare', version: '0.0.0', description: 'A plugin with no skill' };

const FRONT_RE = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const idOf = c => `${c.skill}/${c.name}`;

/** Does this grader only ask if the skill was used? With no skill in the plugin it can never pass. */
export function asksForSkill(text) {
  const front = FRONT_RE.exec(text)?.[1] ?? '';
  return /^type:[ \t]*["']?tool_used\b/m.test(front) && /^tool:[ \t]*["']?Skill["']?[ \t]*$/m.test(front);
}

export const isWeak = r => r.passed > r.runs / 2;

const isTrue = (r, c, model) => Boolean(r) && r.hash === c.hash && r.model === model;

/** What the results say about the cases. cases: [{ skill, name, hash }], results: { "<skill>/<case>": result } -> { good, weak, open }: lists of cases */
export function judge(cases, results, model) {
  const out = { good: [], weak: [], open: [] };
  for (const c of cases) {
    const r = Object.hasOwn(results, idOf(c)) ? results[idOf(c)] : null;
    out[!isTrue(r, c, model) ? 'open' : isWeak(r) ? 'weak' : 'good'].push(c);
  }
  return out;
}

/** The results that are still true, sorted by name; the ones of a removed or changed case are gone. */
export function keepTrue(cases, results, model) {
  const { good, weak } = judge(cases, results, model);
  return Object.fromEntries([...good, ...weak].map(idOf).sort().map(id => [id, results[id]]));
}

/** The public line of the hidden cases of one skill, or null while one of them has no result. It names no case. */
export function hiddenLine(cases, results, model, hash) {
  const { weak, open } = judge(cases, results, model);
  return open.length || !cases.length ? null : { hash, model, cases: cases.length, weak: weak.length };
}

/** Practice cases by name, hidden ones as a number for each skill. */
export function shown(cases) {
  const hidden = {};
  for (const c of cases.filter(x => x.hidden)) hidden[c.skill] = (hidden[c.skill] ?? 0) + 1;
  return { practice: cases.filter(c => !c.hidden).map(idOf).sort(), hidden };
}

export const isEmpty = list => !list.practice.length && !Object.keys(list.hidden).length;
