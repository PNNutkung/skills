// The monthly refresh of the exam cases (ADR 0048): which skills are due, which hidden case moves to the practice set, which practice case goes. Pure.
export const SKILLS_MONTH = 5, PRACTICE_MAX = 5;
const FILE = 'tools/exam/refresh.json';

const compare = (a, b) => Number(a > b) - Number(a < b);
const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v));

/** The text of refresh.json, null when there is no file -> { <skill>: day of its last refresh } */
export function parseDays(text) {
  if (text === null) return {};
  let data = null;
  try { data = JSON.parse(text); } catch { /* refused below */ }
  const days = data?.skills;
  if (data?.version !== 1 || typeof days !== 'object' || days === null || Array.isArray(days) || !Object.values(days).every(isDay)) throw new Error(`${FILE} is broken: it needs {"version":1,"skills":{"<skill>":"YYYY-MM-DD"}}`);
  return days;
}

export const writeDays = days => ({ version: 1, skills: Object.fromEntries(Object.entries(days).sort(([a], [b]) => compare(a, b))) });

/** left: how many refreshes this month (YYYY-MM) still needs; open: the skills that had none in it. */
export function openSkills(names, days, month) {
  const open = names.filter(n => (days[n] ?? '').slice(0, 'YYYY-MM'.length) < month), done = names.length - open.length;
  return { left: Math.max(0, Math.min(SKILLS_MONTH, names.length) - done), open };
}

/** cases: [{ name, age }]; the oldest first, and the name decides when the age is the same. */
export const byAge = cases => [...cases].sort((a, b) => compare(a.age, b.age) || compare(a.name, b.name));

/** The oldest practice cases over the limit. A name in keep never goes, so more can stay. */
export const surplus = (cases, keep) => byAge(cases).filter(c => !keep.includes(c.name)).slice(0, Math.max(0, cases.length - PRACTICE_MAX));
