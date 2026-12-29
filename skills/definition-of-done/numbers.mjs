// The rules for ADR numbers and the plugin version, with no git and no network: dod.mjs, renumber.mjs and rules/checks/numbers.mjs (CI) use the
// same ones (ADR "Free ADR numbers and plugin versions"). A version is x.y.z with whole numbers; anything else is not compared.
import { nextNumber } from './adr.mjs';

export const MANIFEST = '.claude-plugin/plugin.json';
const STEPS = ['major', 'minor', 'patch'];
const RENUMBER = 'Run: node skills/definition-of-done/dod.mjs renumber';
const SHIPPED = /^(?:skills|hooks|lib|rules)\//;
const NOT_SHIPPED = /^rules\/checks\/|\.test\.mjs$/;

const MAX_ADR = 9999; // an ADR file name has four digits

const parts = v => (typeof v === 'string' && /^(\d{1,9})\.(\d{1,9})\.(\d{1,9})$/.exec(v)?.slice(1).map(Number)) || null;

/** -1, 0 or 1; null when one of them is not x.y.z. */
export function compareVersions(a, b) {
  const x = parts(a), y = parts(b);
  if (!x || !y) return null;
  const at = x.findIndex((n, i) => n !== y[i]);
  return at < 0 ? 0 : Math.sign(x[at] - y[at]);
}

/** The step from one version up to another: major, minor or patch; null when it does not go up. */
export function stepOf(from, to) {
  if (compareVersions(to, from) !== 1) return null;
  const x = parts(from), y = parts(to);
  return STEPS[x.findIndex((n, i) => n !== y[i])];
}

/** The step that a version was made with, from its form: 3.0.0 major, 2.46.0 minor, 2.45.1 patch. It stays right when others raised it in between. */
export const kindOf = version => STEPS[Math.max(0, parts(version).findLastIndex(n => n > 0))];

/** The version one step (major, minor, patch) above this one. */
export function nextVersion(version, step) {
  const at = STEPS.indexOf(step);
  return parts(version).map((n, i) => (i < at ? n : i === at ? n + 1 : 0)).join('.');
}

/** The highest x.y.z of a list, or null. */
export const highest = versions => versions.filter(parts).sort(compareVersions).at(-1) ?? null;

/**
 * The free numbers above all held ones; with 9999 held (a typo in one pull request), the highest ADR number that is free above a held one.
 * held: { adr: [{ n }], version: [{ version }] } -> { adr, version: { patch, minor, major } | null }
 */
export function pick(held) {
  const top = highest(held.version.map(h => h.version));
  const taken = new Set([0, ...held.adr.map(h => h.n)]);
  const adr = Math.max(...[...taken].map(n => n + 1).filter(n => n <= MAX_ADR && !taken.has(n)));
  return { adr, version: top && { patch: nextVersion(top, 'patch'), minor: nextVersion(top, 'minor'), major: nextVersion(top, 'major') } };
}

const numberOf = path => nextNumber([path.split('/').pop()]) - 1;

/** The ADR numbers that two or more files have: [{ n, names }], by number. */
export function doubles(names) {
  const found = new Map();
  for (const name of [...names].sort()) {
    const n = numberOf(name);
    if (n) found.set(n, [...(found.get(n) ?? []), name]);
  }
  return [...found].filter(([, all]) => all.length > 1).map(([n, all]) => ({ n, names: all }));
}

/** True for a file that users of the plugin get: a change of it needs a new version. */
export const isShipped = path => path === MANIFEST || (SHIPPED.test(path) && !NOT_SHIPPED.test(path));

/**
 * The CI check. names: the ADR files; changed: the files of the pull request; base, now: the plugin version on the default branch and here (null: no
 * manifest). -> errors
 */
export function judge({ names, changed, base, now }) {
  const errors = doubles(names).map(d => `ADR number ${d.n} is used ${d.names.length} times: ${d.names.join(', ')}. ${RENUMBER}`);
  const order = compareVersions(now, base), shipped = changed.filter(isShipped);
  if (!shipped.length || order === 1) return errors; // with no shipped file changed, a lower version only says that the branch is behind
  if (order === null) return parts(base) && now !== null ? [...errors, `the plugin version ${now} is not x.y.z: take ${nextVersion(base, 'patch')} or higher`] : errors;
  const files = `, and this branch changes files that users get (${shipped[0]}${shipped.length > 1 ? `, ${shipped.length - 1} more` : ''})`;
  return [...errors, `the plugin version ${now} is not above ${base} of the default branch${files}: take ${nextVersion(base, 'patch')} or higher. ${RENUMBER}`];
}
