// One line of docs/retro/signals.jsonl (ADR 0040): what it must hold. Pure, no I/O.
import { findPrivate } from '../../skills/wiki/private.mjs';

export const SIGNALS = 'docs/retro/signals.jsonl';
export const LOG = 'docs/retro/log.md';
export const REPO_URL = 'https://github.com/PNNutkung/skills';
export const NO_SKILL = 'none'; // CI, tests, tools
export const NO_PROBLEM = 'no-problem'; // a finding that needs no work, such as a check that did its job
export const ASKED = 'asked';   // the `work` of a problem that Nut named
const TEXT_MAX = 300, NAME_MAX = 40;

const isDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const isFilled = v => typeof v === 'string' && v.trim() !== '' && !/[\r\n]/.test(v);
const isName = v => typeof v === 'string' && v.length <= NAME_MAX && /^[a-z\d]+(?:-[a-z\d]+)*$/.test(v);
const isProof = (kind, v) => typeof v === 'string' && v.startsWith(`${REPO_URL}/${kind}/`) && /^[1-9]\d*$/.test(v.slice(`${REPO_URL}/${kind}/`.length));

const FIELDS = {
  date: [isDay, 'a day such as 2026-12-24'],
  work: [isFilled, 'the work of the retro row'],
  finding: [isFilled, 'the id of the finding'],
  skill: [isName, `a skill name or "${NO_SKILL}"`],
  problem: [isName, `a name such as ci-time-cap, at most ${NAME_MAX} characters`],
  fix: [v => v === 'text' || v === 'code', '"text" or "code"'],
  text: [v => isFilled(v) && v.length <= TEXT_MAX, `one line of at most ${TEXT_MAX} characters`],
};
const isCount = v => Number.isSafeInteger(v) && v >= 0, isBase = v => typeof v === 'string' && /^[a-f\d]{40}$/.test(v);
const OPTIONAL = ['run', 'minutes', 'tokens', 'base'];
const MARKS = ['corrected', 'asked'], isRun = v => typeof v === 'string' && /^[a-f\d]{12}$/.test(v);

/** Why one signal is not a good line: [reason]. */
export function signalErrors(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['it is not a JSON object'];
  const kind = s.asked === true ? 'issues' : 'pull';
  return [
    ...Object.entries(FIELDS).filter(([key, [isGood]]) => !isGood(s[key])).map(([key, [, want]]) => `"${key}" must be ${want}`),
    ...(isProof(kind, s.proof) ? [] : [`"proof" must be a link ${REPO_URL}/${kind}/<number>`]),
    ...MARKS.filter(key => key in s && s[key] !== true).map(key => `"${key}" is true or not there`),
    ...(!('run' in s) || isRun(s.run) ? [] : ['"run" must be the 12 characters that signals.mjs add writes']),
    ...(!('minutes' in s || 'tokens' in s) || (isCount(s.minutes) && isCount(s.tokens)) ? [] : ['"minutes" and "tokens" must be 2 whole numbers, or both not there']),
    ...(!('base' in s) || isBase(s.base) ? [] : ['"base" must be a commit of 40 characters, or not there']),
    ...((s.asked === true) === (s.work === ASKED) ? [] : [`"asked" and the work "${ASKED}" come together`]),
    ...(Object.keys(s).every(key => key in FIELDS || key === 'proof' || OPTIONAL.includes(key) || MARKS.includes(key)) ? [] : ['it has a field that is not known']), // no name: it could be private
  ];
}

/** What makes a signal the same one: the finding of one retro run, also with a better text, a later day or another pull request. The old lines have no run. */
export const keyOf = s => JSON.stringify(s.asked ? [ASKED, s.finding, s.problem] : s.run ? [s.run, s.finding] : [s.work, s.finding, s.text]);
/** The kinds of private text in a line, also in a value that JSON writes with escapes. */
const privateKinds = (raw, value) => [...new Set([raw, ...Object.values(value ?? {}).filter(v => typeof v === 'string')].flatMap(findPrivate).map(p => p.kind))];
/** The row of the retro log that a signal belongs to. */
export const rowKey = ({ date, work }) => JSON.stringify([date, work]);

/** -> { signals, errors: [{ line, why }] }; an error never holds the text of the line. */
export function parseSignals(text) {
  const signals = [], errors = [], seen = new Map();
  text.split('\n').forEach((raw, i) => {
    if (raw.trim() === '') return;
    const line = i + 1;
    let s = null, isJson = true;
    try { s = JSON.parse(raw); } catch { isJson = false; }
    errors.push(...privateKinds(raw, s).map(kind => ({ line, why: `private text: ${kind}` })));
    const bad = isJson ? signalErrors(s) : ['it is not JSON'];
    errors.push(...bad.map(why => ({ line, why })));
    if (bad.length) return;
    if (seen.has(keyOf(s))) errors.push({ line, why: `the same signal as line ${seen.get(keyOf(s))}` });
    else seen.set(keyOf(s), line);
    signals.push(s);
  });
  return { signals, errors };
}

export const lineOf = s => `${JSON.stringify(s)}\n`;

/** The rows of the retro log: [{ date, work, findings }]. */
export const parseLog = text => text.split('\n').map(l => l.split('|').map(c => c.trim())).filter(c => /^\d{4}-\d\d-\d\d$/.test(c[1] ?? ''))
  .map(c => ({ date: c[1], work: c.slice(2, -7).join('|'), findings: Number(c.at(-5)) }));

const countBy = (list, keyFn, amount = () => 1) => list.reduce((m, x) => m.set(keyFn(x), (m.get(keyFn(x)) ?? 0) + amount(x)), new Map());

/** The rows that are new since the base and have fewer new signals than findings: [{ date, work, findings, signals }]; findings is NaN when the row has no number. */
export function missingRows({ oldLog, log, oldSignals, signals }) {
  const findings = r => r.findings, before = countBy(oldLog, rowKey, findings), had = countBy(oldSignals, rowKey), have = countBy(signals, rowKey);
  return [...countBy(log, rowKey, findings)].map(([key, n]) => {
    const [date, work] = JSON.parse(key);
    return { date, work, findings: n - (before.get(key) ?? 0), signals: (have.get(key) ?? 0) - (had.get(key) ?? 0) };
  }).filter(r => !(r.findings <= 0) && !(r.signals >= r.findings));
}

/** The rows that have fewer signals than at the base: a signal may get a better text, but none goes away while its row is in the log. */
export function lostRows({ log, oldSignals, signals }) {
  const have = countBy(signals, rowKey), rows = new Set(log.map(rowKey));
  return [...countBy(oldSignals, rowKey)].filter(([key, n]) => rows.has(key) && (have.get(key) ?? 0) < n).map(([key, n]) => { const [date, work] = JSON.parse(key); return { date, work, lost: n - (have.get(key) ?? 0) }; });
}
